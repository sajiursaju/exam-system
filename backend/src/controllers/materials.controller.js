const fs = require("fs");
const path = require("path");
const { z } = require("zod");
const db = require("../lib/prisma");
const asyncHandler = require("../lib/asyncHandler");
const { materialDir } = require("../middleware/materialUpload");

const createSchema = z.object({
    title: z.string().trim().min(2).max(200),
    category: z.string().trim().min(1).max(100),
    materialType: z.enum(["PDF", "VIDEO", "OTHER"]).optional().default("PDF"),
    sourceType: z.enum(["FILE", "DRIVE"]).optional().default("FILE"),
    driveLink: z.string().trim().max(1000).optional(),
});

function removeFile(fileName) {
    if (!fileName) return;
    fs.promises.unlink(path.join(materialDir, fileName)).catch(() => {});
}

function normalizeDriveLink(link) {
    if (!link) return null;
    const trimmed = link.trim();
    const matchD = trimmed.match(/\/d\/([^\/\?]+)/);
    const matchId = trimmed.match(/[?&]id=([^&]+)/);
    const fileId = matchD ? matchD[1] : matchId ? matchId[1] : null;
    if (!fileId) return null;
    return {
        fileId,
        preview: `https://drive.google.com/file/d/${fileId}/preview`,
        download: `https://drive.google.com/uc?export=download&id=${fileId}`,
        original: trimmed,
    };
}

async function studentCategory(studentId) {
    const student = await db.student.findUnique({
        where: { id: studentId },
        select: { targetExam: true },
    });
    return student && student.targetExam ? student.targetExam.trim() : null;
}

exports.create = asyncHandler(async(req, res) => {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
        if (req.file) removeFile(req.file.filename);
        return res.status(400).json({ message: "Title and category are required" });
    }
    const { title, category, sourceType, materialType } = parsed.data;

    if (sourceType === "DRIVE") {
        if (req.file) removeFile(req.file.filename);
        if (!parsed.data.driveLink) {
            return res.status(400).json({ message: "Please paste Google Drive link" });
        }
        const normalized = normalizeDriveLink(parsed.data.driveLink);
        if (!normalized) {
            return res.status(400).json({ message: "Invalid Google Drive link" });
        }
        const material = await db.material.create({
            data: {
                title,
                category,
                materialType: materialType || "PDF",
                sourceType: "DRIVE",
                driveLink: normalized.preview,
                driveFileId: normalized.fileId,
                fileName: null,
                originalName: materialType === "VIDEO" ? "Google Drive Video" : "Google Drive PDF",
                fileSize: 0,
            },
            select: { id: true, title: true, category: true, materialType: true, sourceType: true, driveLink: true, originalName: true, fileSize: true, createdAt: true },
        });
        return res.status(201).json({ material });
    }

    if (!req.file) {
        return res.status(400).json({ message: "Please choose a PDF file" });
    }
    const material = await db.material.create({
        data: {
            title,
            category,
            materialType: materialType || "PDF",
            sourceType: "FILE",
            driveLink: null,
            driveFileId: null,
            fileName: req.file.filename,
            originalName: req.file.originalname.slice(0, 255),
            fileSize: req.file.size,
        },
        select: { id: true, title: true, category: true, materialType: true, sourceType: true, driveLink: true, originalName: true, fileSize: true, createdAt: true },
    });
    res.status(201).json({ material });
});

exports.list = asyncHandler(async(req, res) => {
    let where = {};
    if (req.user.role === "STUDENT") {
        const category = await studentCategory(req.user.id);
        if (!category) return res.json({ materials: [] });
        where = { category };
    }
    const materials = await db.material.findMany({
        where,
        orderBy: { createdAt: "desc" },
        select: { id: true, title: true, category: true, materialType: true, sourceType: true, driveLink: true, originalName: true, fileSize: true, createdAt: true },
    });
    res.json({ materials });
});

exports.download = asyncHandler(async(req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Invalid id" });
    const material = await db.material.findUnique({ where: { id } });
    if (!material) return res.status(404).json({ message: "File not found" });
    if (req.user.role === "STUDENT") {
        const category = await studentCategory(req.user.id);
        const allowed = category && category.toLowerCase() === material.category.trim().toLowerCase();
        if (!allowed) return res.status(403).json({ message: "This file is not for your category" });
    }
    if (material.sourceType === "DRIVE" || material.driveLink) {
        const normalized = normalizeDriveLink(material.driveLink || "");
        if (!normalized) return res.status(404).json({ message: "Drive link is broken" });
        if (req.query.download === "true") return res.redirect(normalized.download);
        return res.redirect(normalized.preview);
    }
    const filePath = path.join(materialDir, material.fileName);
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: "File is missing on the server" });
    const isDownload = req.query.download === "true";
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${isDownload ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(material.originalName)}`);
    res.sendFile(filePath);
});

exports.remove = asyncHandler(async(req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Invalid id" });
    const material = await db.material.findUnique({ where: { id } });
    if (!material) return res.status(404).json({ message: "File not found" });
    await db.material.delete({ where: { id } });
    if (material.sourceType !== "DRIVE" && material.fileName) removeFile(material.fileName);
    res.json({ message: "Deleted" });
});