// backend/src/routes/bookOrders.routes.js
const express = require("express");
const router = express.Router();
const {
    createBookOrder,
    getMyBookOrders,
    getAllBookOrders,
    updateBookOrderStatus,
    downloadBookPdf,
    viewBookPdf,
    getViewInfo,
} = require("../controllers/bookOrders.controller");
const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/role");

// STUDENT ONLY - NO BUY WITHOUT SIGN UP
router.post("/", requireAuth, createBookOrder);

// ✅ NEW - Frontend calls this first, returns JSON
router.get("/:token/view-info", requireAuth, getViewInfo);

// ✅ NEW - Frontend iframe uses this, pdfUrl from getViewInfo
// NO requireAuth here - iframe cannot send Authorization header, token itself is secret
router.get("/:token/view", viewBookPdf);

// PUBLIC - token itself is auth - KEEP OLD for old links
// FIX: view -> viewBookPdf, download -> downloadBookPdf - DO NOT SWAP
router.get("/download/:token", downloadBookPdf);
router.get("/view/:token", viewBookPdf);

// STUDENT
router.get("/my", requireAuth, getMyBookOrders);

// ADMIN
router.get("/", requireAuth, requireRole("ADMIN"), getAllBookOrders);
router.patch("/:id/status", requireAuth, requireRole("ADMIN"), updateBookOrderStatus);
router.patch("/:id", requireAuth, requireRole("ADMIN"), updateBookOrderStatus);
router.put("/:id", requireAuth, requireRole("ADMIN"), updateBookOrderStatus);
router.put("/:id/status", requireAuth, requireRole("ADMIN"), updateBookOrderStatus);

module.exports = router;