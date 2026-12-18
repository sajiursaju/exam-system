// backend/src/routes/pdf.routes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const pdfController = require("../controllers/pdf.controller");
const { requireAuth } = require("../middleware/auth");

function staffOnly(req, res, next) {
    if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "TEACHER")) {
        return res.status(403).json({ message: "Admins and teachers only" });
    }
    next();
}

// Store file in memory temporarily for parsing, max 15MB
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 15 * 1024 * 1024 },
});

router.post("/parse", requireAuth, staffOnly, upload.single("pdf"), pdfController.parsePdf);

module.exports = router;