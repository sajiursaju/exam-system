const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();
const { getBooks, getAllBooksAdmin, getBookBySlug, createBook, updateBook, deleteBook } = require("../controllers/books.controller");
const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/role");

const bookDir = path.join(__dirname, "../../uploads/books");
const coverDir = path.join(__dirname, "../../uploads/covers");
if (!fs.existsSync(bookDir)) fs.mkdirSync(bookDir, { recursive: true });
if (!fs.existsSync(coverDir)) fs.mkdirSync(coverDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, file.fieldname === "cover" || file.fieldname === "coverFile" ? coverDir : bookDir),
    filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_")),
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });
const uploadFields = upload.fields([
    { name: "pdf", maxCount: 1 },
    { name: "pdfFile", maxCount: 1 },
    { name: "cover", maxCount: 1 },
    { name: "coverFile", maxCount: 1 },
]);

const adminOnly = [requireAuth, requireRole("ADMIN")];

function normalizeFiles(req, res, next) {
    if (req.files) {
        req.file = (req.files.pdf && req.files.pdf[0]) || (req.files.pdfFile && req.files.pdfFile[0]) || undefined;
        req.coverFile = (req.files.cover && req.files.cover[0]) || (req.files.coverFile && req.files.coverFile[0]) || undefined;
    }
    next();
}

router.get("/", (req, res, next) => {
    const isAdminCall = req.baseUrl.includes("/admin");
    if (isAdminCall) {
        return requireAuth(req, res, () => requireRole("ADMIN")(req, res, () => getAllBooksAdmin(req, res, next)));
    }
    return getBooks(req, res, next);
});

router.get("/:slug", getBookBySlug);
router.post("/", ...adminOnly, uploadFields, normalizeFiles, createBook);
router.put("/:id", ...adminOnly, uploadFields, normalizeFiles, updateBook);
router.patch("/:id", ...adminOnly, uploadFields, normalizeFiles, updateBook);
router.delete("/:id", ...adminOnly, deleteBook);

module.exports = router;