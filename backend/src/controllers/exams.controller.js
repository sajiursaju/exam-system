const { z } = require("zod");
const prisma = require("../lib/prisma");
const asyncHandler = require("../lib/asyncHandler");
const { getOwnedExam, httpError } = require("../lib/exam-access");

const examSchema = z
    .object({
        title: z.string().min(3).max(200),
        targetExam: z
            .string()
            .trim()
            .max(100)
            .nullish()
            .transform((v) => v || null),
        description: z.string().max(2000).nullish(),
        durationMinutes: z.number().int().min(1).max(600),
        startTime: z.coerce.date(),
        endTime: z.coerce.date(),
        totalMarks: z.number().int().min(1),
        passingMarks: z.number().int().min(0),
        shuffleQuestions: z.boolean().default(false),
        maxTabSwitches: z.number().int().min(0).max(20).default(3),
    })
    .refine((d) => d.endTime > d.startTime, {
        message: "endTime must be after startTime",
        path: ["endTime"],
    })
    .refine((d) => d.passingMarks <= d.totalMarks, {
        message: "passingMarks cannot exceed totalMarks",
        path: ["passingMarks"],
    });

function withState(exam) {
    const now = new Date();
    let state = "ONGOING";
    if (now < exam.startTime) state = "UPCOMING";
    else if (now > exam.endTime) state = "COMPLETED";
    return {...exam, state };
}

function creatorField(user) {
    if (user.role === "ADMIN") return { createdByAdminId: user.id };
    if (user.role === "TEACHER") return { createdByTeacherId: user.id };
    return {};
}

async function creatorWhere(user) {
    if (user.role === "TEACHER") {
        return { createdByTeacherId: user.id };
    }
    if (user.role === "STUDENT") {
        const student = await prisma.student.findUnique({
            where: { id: user.id },
            select: { targetExam: true },
        });
        if (!student || !student.targetExam) {
            return { id: -1 };
        }
        return { targetExam: student.targetExam };
    }
    return {};
}

exports.create = asyncHandler(async(req, res) => {
    const data = examSchema.parse(req.body);
    const exam = await prisma.exam.create({
        data: {
            ...data,
            ...creatorField(req.user),
        },
    });
    res.status(201).json({ exam });
});

exports.list = asyncHandler(async(req, res) => {
    const isStudent = req.user.role === "STUDENT";
    const where = await creatorWhere(req.user);
    const exams = await prisma.exam.findMany({
        where,
        orderBy: { startTime: "desc" },
        include: isStudent ? {
            _count: { select: { questions: true } },
            attempts: {
                where: { studentId: req.user.id },
                select: { id: true, status: true, totalScore: true },
            },
        } : { _count: { select: { questions: true, attempts: true } } },
    });
    res.json({ exams: exams.map(withState) });
});

exports.getOne = asyncHandler(async(req, res) => {
    const exam = await prisma.exam.findUnique({
        where: { id: Number(req.params.id) },
        include: { _count: { select: { questions: true } } },
    });
    if (!exam) throw httpError(404, "Exam not found");
    res.json({ exam: withState(exam) });
});

exports.update = asyncHandler(async(req, res) => {
    const id = Number(req.params.id);
    await getOwnedExam(req.user, id);
    const data = examSchema.parse(req.body);
    const exam = await prisma.exam.update({ where: { id }, data });
    res.json({ exam });
});

exports.remove = asyncHandler(async(req, res) => {
    const id = Number(req.params.id);
    await getOwnedExam(req.user, id);
    await prisma.exam.delete({ where: { id } });
    res.json({ message: "Exam deleted" });
});

exports.resultsByCategory = asyncHandler(async(req, res) => {
    const targetExam = req.query.targetExam || "";
    const baseWhere = await creatorWhere(req.user);
    const where = {};
    const baseKeys = Object.keys(baseWhere);
    for (let k = 0; k < baseKeys.length; k++) {
        const key = baseKeys[k];
        where[key] = baseWhere[key];
    }
    if (targetExam && targetExam !== "All") {
        where.targetExam = targetExam;
    }
    const examsList = await prisma.exam.findMany({
        where: where,
        orderBy: { startTime: "desc" },
        include: {
            attempts: {
                where: req.user.role === "STUDENT" ? { studentId: req.user.id } : {},
                orderBy: { startTime: "desc" },
                take: 100,
                include: { student: true }
            }
        }
    });
    const results = [];
    for (let i = 0; i < examsList.length; i++) {
        const exam = examsList[i];
        const attempts = exam.attempts || [];
        for (let j = 0; j < attempts.length; j++) {
            const a = attempts[j];
            let studentName = "Student";
            let studentPhone = "";
            if (a.student) {
                if (a.student.name) {
                    studentName = a.student.name;
                }
                if (a.student.phone) {
                    studentPhone = a.student.phone;
                }
            }
            let score = 0;
            if (a.totalScore) {
                score = a.totalScore;
            }
            results.push({
                id: a.id,
                examTitle: exam.title,
                targetExam: exam.targetExam,
                studentName: studentName,
                phone: studentPhone,
                score: score,
                total: exam.totalMarks,
                status: a.status,
                createdAt: a.createdAt
            });
        }
    }
    res.json({ success: true, results: results });
});