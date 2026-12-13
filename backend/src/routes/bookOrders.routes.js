const express = require("express");
const router = express.Router();
const { createBookOrder, getMyBookOrders, getAllBookOrders, updateBookOrderStatus, downloadBookPdf } = require("../controllers/bookOrders.controller");
const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/role");

// PUBLIC - anyone can buy, guest + student, no login needed
router.post("/", createBookOrder);

// PUBLIC with token - token itself is auth, do NOT add requireAuth here
// Guest buyers buy with phone only, they have no login
router.get("/download/:token", downloadBookPdf);

// STUDENT - must be BEFORE "/" otherwise Express confuses it
router.get("/my", requireAuth, getMyBookOrders);

// ADMIN - all orders
router.get("/", requireAuth, requireRole("ADMIN"), getAllBookOrders);
router.patch("/:id/status", requireAuth, requireRole("ADMIN"), updateBookOrderStatus);

router.patch("/:id", requireAuth, requireRole("ADMIN"), updateBookOrderStatus);
router.put("/:id", requireAuth, requireRole("ADMIN"), updateBookOrderStatus);
router.put("/:id/status", requireAuth, requireRole("ADMIN"), updateBookOrderStatus);

module.exports = router;
