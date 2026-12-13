const  { z } = require("zod");
const prisma = require("../lib/prisma");
const  asyncHandler = require("../lib/asyncHandler");

console.log("Notice model in controller:", !!prisma.notice);

const  noticeSchema = z.object({
    title: z.string().trim().min(2).max(200),
    content: z.string().trim().min(2),
    isPublished: z.boolean().optional(),
    isPinned: z.boolean().optional(),
    // NEW - matches your Model
    category: z.string().trim().max(100).optional(),
    targetExam: z.string().trim().max(100).optional(),
    attachment: z.string().trim().max(500).optional().nullable(),
    attachmentType: z.string().trim().max(20).optional().nullable(),
    publishAt: z.string().optional().nullable(),
    expiresAt: z.string().optional().nullable(),
});

const  cleanData = (d) => {
    const  out = {
        title: d.title,
        content: d.content,
        isPublished: d.isPublished ?? false,
        isPinned: d.isPinned ?? false,
        category: d.category || "GENERAL",
        targetExam: d.targetExam || "ALL",
        attachment: d.attachment || null,
        attachmentType: d.attachmentType || null,
    };
    if (d.publishAt) out.publishAt = new Date(d.publishAt);
    if (d.expiresAt) out.expiresAt = new Date(d.expiresAt);
    return out;
};

// Public: Everyone can see published notices
// ?targetExam=HSC - only that exam + ALL
exports.listPublic = asyncHandler(async(req, res) => {
    const  now = new Date();
    const  targetExam = String(req.query.targetExam || "ALL");
    const  where = {
        isPublished: true,
        AND: [
            { OR: [{ publishAt: null }, { publishAt: { lte: now } }] },
            { OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] },
        ],
    };
    if (targetExam !== "ALL") {
        where.OR = [{ targetExam: "ALL" }, { targetExam }];
    }
    // If ?category=EXAM / RESULT etc
    if (req.query.category) where.category = String(req.query.category);

    const  notices = await prisma.notice.findMany({
        where,
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    });
    res.json(notices);
});

// Admin: Get all notices
exports.listAdmin = asyncHandler(async(req, res) => {
    const  where = {};
    if (req.query.category) where.category = String(req.query.category);
    if (req.query.targetExam) where.targetExam = String(req.query.targetExam);
    const  notices = await prisma.notice.findMany({
        where,
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    });
    res.json(notices);
});

// Admin: Create notice
exports.create = asyncHandler(async(req, res) => {
    const  parsed = noticeSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid notice information", errors: parsed.error.flatten() });
    }
    const  notice = await prisma.notice.create({ data: cleanData(parsed.data) });
    res.status(201).json({ message: "Notice created successfully", notice });
});

// Admin: Update notice
exports.update = asyncHandler(async(req, res) => {
    const  id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid notice ID" });
    const  parsed = noticeSchema.partial().safeParse(req.body);
    if (!parsed.success || Object.keys(parsed.data || {}).length === 0) {
        return res.status(400).json({ message: "Please provide valid notice information", errors: parsed.success ? undefined : parsed.error.flatten() });
    }
    const  data = {...parsed.data };
    if (data.publishAt) data.publishAt = new Date(data.publishAt);
    if (data.expiresAt) data.expiresAt = new Date(data.expiresAt);
    const  notice = await prisma.notice.update({ where: { id }, data });
    res.json({ message: "Notice updated successfully", notice });
});

// Admin: Publish / Unpublish
exports.togglePublish = asyncHandler(async(req, res) => {
    const  id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid notice ID" });
    const  existing = await prisma.notice.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: "Notice not found" });
    const  notice = await prisma.notice.update({ where: { id }, data: { isPublished: !existing.isPublished } });
    res.json({ message: "Notice publication status updated", notice });
});

// Admin: Pin / Unpin
exports.togglePin = asyncHandler(async(req, res) => {
    const  id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid notice ID" });
    const  existing = await prisma.notice.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: "Notice not found" });
    const  notice = await prisma.notice.update({ where: { id }, data: { isPinned: !existing.isPinned } });
    res.json({ message: "Notice pin status updated", notice });
});

// Admin: Delete
exports.remove = asyncHandler(async(req, res) => {
    const  id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid notice ID" });
    await prisma.notice.delete({ where: { id } });
    res.json({ message: "Notice deleted successfully" });
});



