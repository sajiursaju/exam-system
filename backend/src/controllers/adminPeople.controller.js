
const { z } = require("zod");
const bcrypt = require("bcryptjs");

const prisma = require("../lib/prisma");
const asyncHandler = require("../lib/asyncHandler");
const { findByEmail } = require("../lib/accounts");

const {
    PERMISSION_KEYS,
    DEFAULT_PERMISSIONS,
} = require("../lib/teacher-permissions");

const PAGE_SIZE = 10;

// ==========================================
// SELECT FIELDS
// ==========================================

const studentSelect = {
    id: true,
    name: true,
    email: true,
    status: true,
    createdAt: true,
    phone: true,
    avatarUrl: true,
    studentCode: true,
    institute: true,
    targetExam: true,
};

const teacherSelect = {
    id: true,
    name: true,
    email: true,
    status: true,
    createdAt: true,
    phone: true,
    avatarUrl: true,
    subject: true,
    designation: true,
};

// ==========================================
// MODEL HELPER
// ==========================================

function modelFor(role) {
    return role === "STUDENT"
        ? { model: prisma.student, select: studentSelect }
        : { model: prisma.teacher, select: teacherSelect };
}

// ==========================================
// VALIDATION SCHEMAS
// ==========================================

const listQuery = z.object({
    role: z.enum(["STUDENT", "TEACHER"]),
    status: z.enum([
        "PENDING",
        "ACTIVE",
        "DEACTIVATED",
    ]).optional(),
    search: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
});

const statusBody = z.object({
    role: z.enum(["STUDENT", "TEACHER"]),
    status: z.enum(["ACTIVE", "DEACTIVATED"]),
});

const permissionsBody = z.object({
    permissions: z.array(z.string()).max(PERMISSION_KEYS.length).refine(
        (permissions) =>
            permissions.every((permission) =>
                PERMISSION_KEYS.includes(permission)
            ),
        {
            message: "One or more permissions are invalid",
        }
    ),
});

// Create Teacher validation
const createTeacherSchema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(150),
    password: z.string().min(8).max(72),

    phone: z.string().trim().max(20).optional(),
    address: z.string().trim().max(5000).optional(),
    designation: z.string().trim().max(100).optional(),
    subject: z.string().trim().max(100).optional(),
    qualification: z.string().trim().max(150).optional(),
    bio: z.string().trim().max(5000).optional(),
});

// ==========================================
// HELPER
// ==========================================

function validId(value) {
    const id = Number(value);

    return Number.isInteger(id) && id > 0
        ? id
        : null;
}

// ==========================================
// CREATE TEACHER
// Admin only
// ==========================================

exports.createTeacher = asyncHandler(async (req, res) => {
    const data = createTeacherSchema.parse(req.body);

    const email = data.email.toLowerCase();

    // Check duplicate email across Admin, Teacher and Student
    const existingUser = await findByEmail(email);

    if (existingUser) {
        return res.status(409).json({
            message: "This email is already registered",
        });
    }

    // Securely hash teacher password
    const passwordHash = await bcrypt.hash(
        data.password,
        10
    );

    // Create teacher account
    const teacher = await prisma.teacher.create({
        data: {
            name: data.name,
            email,
            passwordHash,

            phone: data.phone || null,
            address: data.address || null,
            designation: data.designation || null,
            subject: data.subject || null,
            qualification: data.qualification || null,
            bio: data.bio || null,

            // Admin must approve the teacher
            status: "PENDING",
        },
        select: teacherSelect,
    });

    return res.status(201).json({
        message:
            "Teacher account created successfully. Admin approval is required before login.",

        teacher: {
            ...teacher,
            role: "TEACHER",
        },
    });
});

// ==========================================
// DASHBOARD COUNTS
// ==========================================

exports.counts = asyncHandler(async (req, res) => {
    // Teacher gets only active student count
    if (req.user.role === "TEACHER") {
        const students = await prisma.student.count({
            where: {
                status: "ACTIVE",
            },
        });

        return res.json({
            students,
        });
    }

    // Admin gets all counts
    const [
        students,
        teachers,
        pendingStudents,
        pendingTeachers,
    ] = await prisma.$transaction([
        prisma.student.count(),
        prisma.teacher.count(),
        prisma.student.count({
            where: {
                status: "PENDING",
            },
        }),
        prisma.teacher.count({
            where: {
                status: "PENDING",
            },
        }),
    ]);

    return res.json({
        students,
        teachers,
        pending: pendingStudents + pendingTeachers,
    });
});

// ==========================================
// LIST STUDENTS / TEACHERS
// ==========================================

exports.list = asyncHandler(async (req, res) => {
    const {
        role,
        status,
        search,
        page,
    } = listQuery.parse(req.query);

    const isTeacher = req.user.role === "TEACHER";

    // Teacher can only view students
    if (isTeacher && role !== "STUDENT") {
        return res.status(403).json({
            message: "Teachers can only view the student list",
        });
    }

    const where = {};

    if (isTeacher) {
        where.status = "ACTIVE";
    } else if (status) {
        where.status = status;
    }

    if (search) {
        where.OR = [
            {
                name: {
                    contains: search,
                },
            },
            {
                email: {
                    contains: search,
                },
            },
            {
                phone: {
                    contains: search,
                },
            },
        ];
    }

    const {
        model,
        select,
    } = modelFor(role);

    const [total, rows] = await prisma.$transaction([
        model.count({
            where,
        }),

        model.findMany({
            where,
            select,
            orderBy: {
                createdAt: "desc",
            },
            skip: (page - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
        }),
    ]);

    const users = rows.map((row) => ({
        ...row,
        role,
    }));

    return res.json({
        users,
        total,
        page,
        pages: Math.max(
            1,
            Math.ceil(total / PAGE_SIZE)
        ),
        viewerRole: req.user.role,
    });
});

// ==========================================
// ACTIVATE / DEACTIVATE USER
// Admin only
// ==========================================

exports.setStatus = asyncHandler(async (req, res) => {
    const id = validId(req.params.id);

    if (!id) {
        return res.status(400).json({
            message: "Invalid user id",
        });
    }

    const {
        role,
        status,
    } = statusBody.parse(req.body);

    const {
        model,
        select,
    } = modelFor(role);

    const target = await model.findUnique({
        where: {
            id,
        },
        select: {
            id: true,
        },
    });

    if (!target) {
        return res.status(404).json({
            message: "User not found",
        });
    }

    const row = await model.update({
        where: {
            id,
        },
        data: {
            status,
        },
        select,
    });

    return res.json({
        user: {
            ...row,
            role,
        },
    });
});

// ==========================================
// CURRENT USER PERMISSIONS
// ==========================================

exports.myPermissions = asyncHandler(async (req, res) => {
    if (req.user.role === "ADMIN") {
        return res.json({
            permissions: PERMISSION_KEYS,
            isAdmin: true,
        });
    }

    if (req.user.role !== "TEACHER") {
        return res.status(403).json({
            message: "Staff access only",
        });
    }

    const record = await prisma.teacherPermission.findUnique({
        where: {
            teacherId: req.user.id,
        },
        select: {
            permissions: true,
        },
    });

    const permissions = Array.isArray(record?.permissions)
        ? record.permissions
        : DEFAULT_PERMISSIONS;

    return res.json({
        permissions,
        isAdmin: false,
    });
});

// ==========================================
// GET TEACHER PERMISSIONS
// Admin only
// ==========================================

exports.getTeacherPermissions = asyncHandler(async (req, res) => {
    const id = validId(req.params.id);

    if (!id) {
        return res.status(400).json({
            message: "Invalid teacher id",
        });
    }

    const teacher = await prisma.teacher.findUnique({
        where: {
            id,
        },
        select: {
            id: true,
            name: true,
            email: true,
            status: true,
        },
    });

    if (!teacher) {
        return res.status(404).json({
            message: "Teacher not found",
        });
    }

    const record = await prisma.teacherPermission.findUnique({
        where: {
            teacherId: id,
        },
        select: {
            permissions: true,
            updatedAt: true,
        },
    });

    return res.json({
        teacher,

        permissions: Array.isArray(record?.permissions)
            ? record.permissions
            : DEFAULT_PERMISSIONS,

        availablePermissions: PERMISSION_KEYS,

        updatedAt: record?.updatedAt ?? null,
    });
});

// ==========================================
// UPDATE TEACHER PERMISSIONS
// Admin only
// ==========================================

exports.updateTeacherPermissions = asyncHandler(async (req, res) => {
    const id = validId(req.params.id);

    if (!id) {
        return res.status(400).json({
            message: "Invalid teacher id",
        });
    }

    const {
        permissions,
    } = permissionsBody.parse(req.body);

    const teacher = await prisma.teacher.findUnique({
        where: {
            id,
        },
        select: {
            id: true,
            name: true,
            email: true,
        },
    });

    if (!teacher) {
        return res.status(404).json({
            message: "Teacher not found",
        });
    }

    const uniquePermissions = [
        ...new Set(permissions),
    ];

    const record = await prisma.teacherPermission.upsert({
        where: {
            teacherId: id,
        },

        create: {
            teacherId: id,
            permissions: uniquePermissions,
        },

        update: {
            permissions: uniquePermissions,
        },

        select: {
            permissions: true,
            updatedAt: true,
        },
    });

    return res.json({
        message: "Teacher permissions updated successfully",

        teacher,

        permissions: record.permissions,

        updatedAt: record.updatedAt,
    });
});

