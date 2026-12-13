const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();
const { getBooks, getBookBySlug, createBook, updateBook, deleteBook } = require("../controllers/books.controller");
const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/role");
const bookDir = path.join(__dirname, "../../uploads/books");
const coverDir = path.join(__dirname, "../../uploads/covers");
if (!fs.existsSync(bookDir)) fs.mkdirSync(bookDir, { recursive: true });
if (!fs.existsSync(coverDir)) fs.mkdirSync(coverDir, { recursive: true });
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, file.fieldname === "cover" ? coverDir : bookDir),
    filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_")),
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });
const uploadFields = upload.fields([{ name: "pdf", maxCount: 1 }, { name: "cover", maxCount: 1 }]);
const adminOnly = [requireAuth, requireRole("ADMIN")];
router.get("/", getBooks);
router.get("/:slug", getBookBySlug);
router.post("/", ...adminOnly, uploadFields, createBook);
router.put("/:id", ...adminOnly, uploadFields, updateBook);
router.patch("/:id", ...adminOnly, uploadFields, updateBook);
router.delete("/:id", ...adminOnly, deleteBook);
module.exports = router;