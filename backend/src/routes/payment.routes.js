const express = require("express");
const { requireAuth } = require("../middleware/auth");
const {
    submitPayment,
    getMyPayments,
    getMyExamAccesses,
    getTrialStatus,
    startFreeTrial,
    getAllPayments,
    approvePayment,
    rejectPayment,
    getPaymentStats,
    getPaymentSettings,
    updatePaymentSettings,
    getRevenue,
} = require("../controllers/payment.controller");
const router = express.Router();

const requireStudent = (req, res, next) => {
    const role = String((req.user && req.user.role) || "").toUpperCase();
    if (role !== "STUDENT") return res.status(403).json({ message: "Students only" });
    next();
};
const requireAdmin = (req, res, next) => {
    const role = String((req.user && req.user.role) || "").toUpperCase();
    if (role !== "ADMIN") return res.status(403).json({ message: "Admins only" });
    next();
};

// Public - Cart uses this, no login needed
router.get("/settings", getPaymentSettings);

router.post("/submit", requireAuth, requireStudent, submitPayment);
router.get("/my-payments", requireAuth, requireStudent, getMyPayments);
router.get("/my-accesses", requireAuth, requireStudent, getMyExamAccesses);
router.get("/trial-status", requireAuth, requireStudent, getTrialStatus);
router.post("/start-trial", requireAuth, requireStudent, startFreeTrial);

router.get("/all", requireAuth, requireAdmin, getAllPayments);
router.put("/approve/:id", requireAuth, requireAdmin, approvePayment);
router.put("/reject/:id", requireAuth, requireAdmin, rejectPayment);
router.get("/stats", requireAuth, requireAdmin, getPaymentStats);
router.get("/revenue", requireAuth, requireAdmin, getRevenue);
router.put("/settings", requireAuth, requireAdmin, updatePaymentSettings);

module.exports = router;