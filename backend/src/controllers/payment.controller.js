const prisma = require("../lib/prisma");

const PAYMENT_AMOUNT = 99;
const DEFAULT_TRIAL_DAYS = 7;

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const sendError = (res, error, fallback = "Something went wrong") => {
    console.error(error);
    return res.status(error.statusCode || 500).json({
        message: error.message || fallback,
    });
};

const getSettings = async() => {
    const settings = await prisma.paymentSetting.findMany();
    const result = {};
    for (const setting of settings) {
        result[setting.key] = setting.value;
    }
    return {
        bkash: result.bkash || "",
        nagad: result.nagad || "",
        rocket: result.rocket || "", // <-- ADDED ROCKET
        bkash_enabled: result.bkash_enabled === undefined ? "true" : result.bkash_enabled,
        nagad_enabled: result.nagad_enabled === undefined ? "true" : result.nagad_enabled,
        rocket_enabled: result.rocket_enabled === undefined ? "true" : result.rocket_enabled, // <-- ADDED
        exam_price: result.exam_price || String(PAYMENT_AMOUNT),
        free_trial_enabled: result.free_trial_enabled === undefined ? "true" : result.free_trial_enabled,
        free_trial_days: result.free_trial_days || String(DEFAULT_TRIAL_DAYS),
        exam_offer_enabled: result.exam_offer_enabled || "false",
        exam_offer_exam_ids: result.exam_offer_exam_ids || "",
        // ===== NEW: DELIVERY =====
        delivery_free: result.delivery_free || "false",
        delivery_inside_dhaka: result.delivery_inside_dhaka || "60",
        delivery_outside_dhaka: result.delivery_outside_dhaka || "120",
        cash_on_delivery: result.cash_on_delivery === undefined ? "true" : result.cash_on_delivery,
    };
};

const getTrialConfig = async() => {
    const settings = await getSettings();
    const parsedDays = Number.parseInt(settings.free_trial_days, 10);
    const days = Number.isInteger(parsedDays) && parsedDays >= 1 && parsedDays <= 3650 ? parsedDays : DEFAULT_TRIAL_DAYS;
    return { enabled: settings.free_trial_enabled === "true", days };
};

const getStudentTrialStatus = async(studentId) => {
    const student = await prisma.student.findUnique({
        where: { id: studentId },
        select: { trialStartedAt: true, trialEndsAt: true },
    });
    if (!student) return null;
    const config = await getTrialConfig();
    const now = new Date();
    const active = !!student.trialEndsAt && new Date(student.trialEndsAt).getTime() > now.getTime();
    const used = !!student.trialStartedAt;
    return {
        enabled: config.enabled,
        days: config.days,
        used,
        eligible: config.enabled && !used,
        active,
        expired: used && !active,
        trialStartedAt: student.trialStartedAt,
        trialEndsAt: student.trialEndsAt,
        remainingMilliseconds: active ? new Date(student.trialEndsAt).getTime() - now.getTime() : 0,
    };
};

// Helper: calculate delivery charge - used by book orders
const getDeliveryCharge = async(area) => {
    const s = await getSettings();
    if (s.delivery_free === "true") return 0;
    if (area === "outside") return Number(s.delivery_outside_dhaka) || 120;
    return Number(s.delivery_inside_dhaka) || 60;
};

// --------------------------------------------------
// STUDENT: GET TRIAL STATUS
// GET /payments/trial-status
// --------------------------------------------------
exports.getTrialStatus = async(req, res) => {
    try {
        const status = await getStudentTrialStatus(req.user.id);
        if (!status) return res.status(404).json({ message: "Student not found" });
        return res.json(status);
    } catch (error) { return sendError(res, error, "Could not load trial status"); }
};

// --------------------------------------------------
// STUDENT: START FREE TRIAL
// POST /payments/start-trial
// --------------------------------------------------
exports.startFreeTrial = async(req, res) => {
    try {
        const studentId = req.user.id;
        const config = await getTrialConfig();
        if (!config.enabled) return res.status(403).json({ message: "Free trial is currently disabled" });
        const student = await prisma.student.findUnique({ where: { id: studentId }, select: { id: true, trialStartedAt: true, trialEndsAt: true } });
        if (!student) return res.status(404).json({ message: "Student not found" });
        if (student.trialStartedAt) return res.status(409).json({ message: "You have already used your free trial", trialEndsAt: student.trialEndsAt });
        const startedAt = new Date();
        const endsAt = new Date(startedAt.getTime() + config.days * 24 * 60 * 60 * 1000);
        const result = await prisma.student.updateMany({ where: { id: studentId, trialStartedAt: null }, data: { trialStartedAt: startedAt, trialEndsAt: endsAt } });
        if (result.count !== 1) return res.status(409).json({ message: "You have already used your free trial" });
        return res.status(200).json({ message: `Your ${config.days}-day free trial has started`, trialStartedAt: startedAt, trialEndsAt: endsAt, days: config.days });
    } catch (error) { return sendError(res, error, "Could not start free trial"); }
};

// --------------------------------------------------
// STUDENT: SUBMIT PAYMENT - EXAM ONLY
// POST /payments/submit
// --------------------------------------------------
exports.submitPayment = async(req, res) => {
    try {
        const studentId = req.user.id;
        const method = String(req.body.method || "").toLowerCase().trim();
        const transactionId = String(req.body.transactionId || "").trim();
        if (!["bkash", "nagad", "rocket"].includes(method)) return res.status(400).json({ message: "Please select a valid payment method" }); // <-- ROCKET ADDED
        if (!transactionId || transactionId.length > 100) return res.status(400).json({ message: "Please enter a valid transaction ID" });
        const settings = await getSettings();
        // NEW: check enabled flag
        if (method === "bkash" && settings.bkash_enabled === "false") return res.status(400).json({ message: "bKash payment is currently disabled by admin" });
        if (method === "nagad" && settings.nagad_enabled === "false") return res.status(400).json({ message: "Nagad payment is currently disabled by admin" });
        if (method === "rocket" && settings.rocket_enabled === "false") return res.status(400).json({ message: "Rocket payment is currently disabled by admin" }); // <-- ADDED
        if (!settings[method]) return res.status(400).json({ message: `${method} payment is not currently available` });
        const existingPending = await prisma.paymentRequest.findFirst({ where: { studentId, status: "PENDING" } });
        if (existingPending) return res.status(409).json({ message: "You already have a pending payment request", payment: existingPending });
        const existingTransaction = await prisma.paymentRequest.findFirst({ where: { transactionId } });
        if (existingTransaction) return res.status(409).json({ message: "This transaction ID has already been submitted" });
        const amount = Number(settings.exam_price) || PAYMENT_AMOUNT;
        const payment = await prisma.paymentRequest.create({ data: { studentId, method, transactionId, amount, status: "PENDING" } });
        return res.status(201).json({ message: "Payment submitted successfully. Waiting for admin approval.", payment });
    } catch (error) { return sendError(res, error, "Could not submit payment"); }
};

// --------------------------------------------------
// STUDENT: MY PAYMENT HISTORY
// --------------------------------------------------
exports.getMyPayments = async(req, res) => {
    try {
        const payments = await prisma.paymentRequest.findMany({
            where: { studentId: req.user.id },
            include: { examAccesses: { include: { exam: { select: { id: true, title: true, targetExam: true } } } } },
            orderBy: { createdAt: "desc" },
        });
        return res.json(payments);
    } catch (error) { return sendError(res, error, "Could not load payment history"); }
};

// --------------------------------------------------
// STUDENT: MY EXAM ACCESS
// --------------------------------------------------
exports.getMyExamAccesses = async(req, res) => {
    try {
        const accesses = await prisma.examAccess.findMany({
            where: { studentId: req.user.id },
            include: { exam: { select: { id: true, title: true, targetExam: true, startTime: true, endTime: true } } },
            orderBy: { createdAt: "desc" },
        });
        return res.json(accesses);
    } catch (error) { return sendError(res, error, "Could not load exam accesses"); }
};

// --------------------------------------------------
// ADMIN: ALL PAYMENT REQUESTS - NOW WITH ?status= FILTER
// GET /payments/all?status=PENDING
// --------------------------------------------------
exports.getAllPayments = async(req, res) => {
    try {
        const status = String(req.query.status || "").toUpperCase();
        const where = ["PENDING", "APPROVED", "REJECTED"].includes(status) ? { status } : {};
        const payments = await prisma.paymentRequest.findMany({
            where,
            include: {
                student: true,
                examAccesses: { include: { exam: { select: { id: true, title: true, targetExam: true } } } },
            },
            orderBy: { createdAt: "desc" },
        });
        return res.json(payments);
    } catch (error) { return sendError(res, error, "Could not load payment requests"); }
};

// --------------------------------------------------
// ADMIN: APPROVE PAYMENT
// PUT /payments/approve/:id
// --------------------------------------------------
exports.approvePayment = async(req, res) => {
    try {
        const paymentId = Number(req.params.id);
        const examIds = req.body.examIds;
        if (!Number.isInteger(paymentId) || paymentId <= 0) return res.status(400).json({ message: "Invalid payment ID" });
        if (!Array.isArray(examIds) || examIds.length === 0 || !examIds.every((id) => Number.isInteger(Number(id)) && Number(id) > 0)) return res.status(400).json({ message: "Please select at least one valid exam" });
        const uniqueExamIds = [...new Set(examIds.map(Number))];
        const payment = await prisma.paymentRequest.findUnique({ where: { id: paymentId } });
        if (!payment) return res.status(404).json({ message: "Payment request not found" });
        if (payment.status !== "PENDING") return res.status(409).json({ message: "This payment request has already been processed" });
        const exams = await prisma.exam.findMany({ where: { id: { in: uniqueExamIds } }, select: { id: true } });
        if (exams.length !== uniqueExamIds.length) return res.status(400).json({ message: "One or more selected exams do not exist" });
        await prisma.$transaction(async(tx) => {
            await tx.paymentRequest.update({ where: { id: paymentId }, data: { status: "APPROVED" } });
            for (const examId of uniqueExamIds) {
                await tx.examAccess.upsert({
                    where: { studentId_examId: { studentId: payment.studentId, examId } },
                    update: { paymentRequestId: paymentId },
                    create: { studentId: payment.studentId, examId, paymentRequestId: paymentId },
                });
            }
        });
        return res.json({ message: "Payment approved and selected exams unlocked successfully" });
    } catch (error) { return sendError(res, error, "Could not approve payment"); }
};

// --------------------------------------------------
// NEW: ADMIN: FREE APPROVE - Poor Student, No Payment
// PUT /payments/free-approve/:id
// Body: { examIds: [], category: "Exam Access - Free", reason: "..." }
// --------------------------------------------------
exports.freeApprovePayment = async(req, res) => {
    try {
        const paymentId = Number(req.params.id);
        const examIds = Array.isArray(req.body.examIds) ? req.body.examIds.map(Number).filter((n) => n > 0) : [];
        const category = String(req.body.category || "Exam Access - Free");
        const reason = String(req.body.reason || "Poor student - manual free approve");
        if (!Number.isInteger(paymentId) || paymentId <= 0) return res.status(400).json({ message: "Invalid payment ID" });

        const payment = await prisma.paymentRequest.findUnique({ where: { id: paymentId } });
        if (!payment) return res.status(404).json({ message: "Payment request not found" });
        if (payment.status !== "PENDING") return res.status(409).json({ message: "This payment request has already been processed" });

        const isExamCategory = category.includes("Exam") || category.includes("Full Free");
        if (isExamCategory && examIds.length === 0) {
            return res.status(400).json({ message: "Please select at least one exam to unlock for free" });
        }

        await prisma.$transaction(async(tx) => {
            await tx.paymentRequest.update({
                where: { id: paymentId },
                data: { status: "APPROVED", amount: 0, method: "free", transactionId: `FREE-${paymentId}-${Date.now()}` },
            });
            for (const examId of[...new Set(examIds)]) {
                await tx.examAccess.upsert({
                    where: { studentId_examId: { studentId: payment.studentId, examId } },
                    update: { paymentRequestId: paymentId },
                    create: { studentId: payment.studentId, examId, paymentRequestId: paymentId },
                });
            }
        });
        return res.json({ message: `FREE access granted - ${category} - Reason: ${reason}` });
    } catch (error) { return sendError(res, error, "Could not grant free access"); }
};

// --------------------------------------------------
// NEW: ADMIN: DIRECT FREE GRANT - No payment request needed
// POST /payments/grant-free
// Body: { email / phone, category, reason, examIds: [] }
// --------------------------------------------------
exports.grantFreeAccess = async(req, res) => {
    try {
        const email = String(req.body.email || "").trim().toLowerCase();
        const phone = String(req.body.phone || req.body.email || "").trim();
        const category = String(req.body.category || "Exam Access - Free");
        const reason = String(req.body.reason || "Poor student - manual free approve");
        const examIds = Array.isArray(req.body.examIds) ? req.body.examIds.map(Number).filter((n) => n > 0) : [];

        if (!email && !phone) return res.status(400).json({ message: "Student email or phone is required" });

        let student = null;
        if (email) student = await prisma.student.findFirst({ where: { email } });
        if (!student && phone) student = await prisma.student.findFirst({ where: { phone } });
        if (!student) return res.status(404).json({ message: "Student not found with this email/phone. Ask student to register first." });

        const isExamCategory = category.includes("Exam") || category.includes("Full Free");
        let finalExamIds = examIds;
        if (isExamCategory && finalExamIds.length === 0) {
            const exams = await prisma.exam.findMany({ where: { targetExam: student.targetExam }, select: { id: true } });
            finalExamIds = exams.map((e) => e.id);
        }

        const payment = await prisma.$transaction(async(tx) => {
            const created = await tx.paymentRequest.create({
                data: { studentId: student.id, method: "free", transactionId: `FREE-GRANT-${Date.now()}`, amount: 0, status: "APPROVED" },
            });
            for (const examId of[...new Set(finalExamIds)]) {
                await tx.examAccess.upsert({
                    where: { studentId_examId: { studentId: student.id, examId } },
                    update: { paymentRequestId: created.id },
                    create: { studentId: student.id, examId, paymentRequestId: created.id },
                });
            }
            return created;
        });

        return res.status(201).json({ message: `FREE access granted to ${student.name} - ${category} - Reason: ${reason}`, payment, unlockedExamCount: finalExamIds.length });
    } catch (error) { return sendError(res, error, "Could not grant free access"); }
};

// --------------------------------------------------
// ADMIN: REJECT PAYMENT
// --------------------------------------------------
exports.rejectPayment = async(req, res) => {
    try {
        const paymentId = Number(req.params.id);
        if (!Number.isInteger(paymentId) || paymentId <= 0) return res.status(400).json({ message: "Invalid payment ID" });
        const payment = await prisma.paymentRequest.findUnique({ where: { id: paymentId } });
        if (!payment) return res.status(404).json({ message: "Payment request not found" });
        if (payment.status !== "PENDING") return res.status(409).json({ message: "This payment request has already been processed" });
        await prisma.paymentRequest.update({ where: { id: paymentId }, data: { status: "REJECTED" } });
        return res.json({ message: "Payment rejected successfully" });
    } catch (error) { return sendError(res, error, "Could not reject payment"); }
};

// --------------------------------------------------
// ADMIN: PAYMENT STATISTICS
// --------------------------------------------------
exports.getPaymentStats = async(req, res) => {
    try {
        const [total, pending, approved, rejected, revenue] = await Promise.all([
            prisma.paymentRequest.count(),
            prisma.paymentRequest.count({ where: { status: "PENDING" } }),
            prisma.paymentRequest.count({ where: { status: "APPROVED" } }),
            prisma.paymentRequest.count({ where: { status: "REJECTED" } }),
            prisma.paymentRequest.aggregate({ where: { status: "APPROVED" }, _sum: { amount: true } }),
        ]);
        return res.json({ total, pending, approved, rejected, totalEarned: revenue._sum.amount || 0 });
    } catch (error) { return sendError(res, error, "Could not load payment statistics"); }
};

// --------------------------------------------------
// PUBLIC: GET PAYMENT SETTINGS
// --------------------------------------------------
exports.getPaymentSettings = async(req, res) => {
    try { const settings = await getSettings(); return res.json(settings); } catch (error) { return sendError(res, error, "Could not load payment settings"); }
};

// --------------------------------------------------
// ADMIN: UPDATE PAYMENT SETTINGS - NOW WITH DELIVERY + bKash/Nagad/Rocket ON/OFF + exam_price
// --------------------------------------------------
exports.updatePaymentSettings = async(req, res) => {
    try {
        const {
            bkash,
            nagad,
            rocket, // <-- ADDED
            bkash_enabled,
            nagad_enabled,
            rocket_enabled, // <-- ADDED
            exam_price,
            free_trial_enabled,
            free_trial_days,
            exam_offer_enabled,
            exam_offer_exam_ids,
            delivery_free,
            delivery_inside_dhaka,
            delivery_outside_dhaka,
            cash_on_delivery,
        } = req.body;

        const updates = [];
        const pushBool = (key, val) => {
            if (val === undefined) return;
            if (typeof val !== "boolean") throw Object.assign(new Error(`${key} must be true or false`), { statusCode: 400 });
            updates.push({ key, value: String(val) });
        };
        const pushNumber = (key, val, min, max) => {
            if (val === undefined) return;
            const n = Number(val);
            if (!Number.isInteger(n) || n < min || n > max) throw Object.assign(new Error(`${key} must be between ${min} and ${max}`), { statusCode: 400 });
            updates.push({ key, value: String(n) });
        };

        if (bkash !== undefined) updates.push({ key: "bkash", value: String(bkash).trim() });
        if (nagad !== undefined) updates.push({ key: "nagad", value: String(nagad).trim() });
        if (rocket !== undefined) updates.push({ key: "rocket", value: String(rocket).trim() }); // <-- ADDED

        pushBool("bkash_enabled", bkash_enabled);
        pushBool("nagad_enabled", nagad_enabled);
        pushBool("rocket_enabled", rocket_enabled); // <-- ADDED
        pushBool("free_trial_enabled", free_trial_enabled);
        pushBool("exam_offer_enabled", exam_offer_enabled);
        pushBool("delivery_free", delivery_free);
        pushBool("cash_on_delivery", cash_on_delivery);

        pushNumber("exam_price", exam_price, 0, 100000);
        pushNumber("free_trial_days", free_trial_days, 1, 3650);
        pushNumber("delivery_inside_dhaka", delivery_inside_dhaka, 0, 10000);
        pushNumber("delivery_outside_dhaka", delivery_outside_dhaka, 0, 10000);

        if (exam_offer_exam_ids !== undefined) updates.push({ key: "exam_offer_exam_ids", value: String(exam_offer_exam_ids) });

        for (const item of updates) {
            await prisma.paymentSetting.upsert({ where: { key: item.key }, update: { value: item.value }, create: { key: item.key, value: item.value } });
        }
        const settings = await getSettings();
        return res.json({ message: "Payment settings updated successfully", settings });
    } catch (error) { return sendError(res, error, "Could not update payment settings"); }
};

// ADMIN: UNIFIED REVENUE
exports.getRevenue = async(req, res) => {
    try {
        const [courseAgg, bookAgg, courseCount, bookCount] = await Promise.all([
            prisma.paymentRequest.aggregate({ where: { status: "APPROVED" }, _sum: { amount: true } }),
            prisma.bookOrder.aggregate({ where: { status: "PAID" }, _sum: { total: true } }),
            prisma.paymentRequest.count({ where: { status: "APPROVED" } }),
            prisma.bookOrder.count({ where: { status: "PAID" } }),
        ]);
        const courseRevenue = courseAgg._sum.amount || 0;
        const bookRevenue = bookAgg._sum.total || 0;
        return res.json({ courseRevenue, bookRevenue, totalRevenue: courseRevenue + bookRevenue, courseOrders: courseCount, bookOrders: bookCount, totalOrders: courseCount + bookCount });
    } catch (error) { return sendError(res, error, "Could not load revenue"); }
};

// Export helper for book orders to use same delivery logic
exports.getDeliveryCharge = getDeliveryCharge;
exports.getSettings = getSettings;