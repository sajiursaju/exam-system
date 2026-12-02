const express = require("express");
const { requireAuth } = require("../middleware/auth");
const people = require("../controllers/adminPeople.controller");

const router = express.Router();

function adminOnly(req, res, next) {
    if (req.user.role !== "ADMIN") {
        return res.status(403).json({
            message: "Admins only",
        });
    }
    next();
}

router.use(requireAuth);

router.use((req, res, next) => {
    if (req.user.role !== "ADMIN" && req.user.role !== "TEACHER") {
        return res.status(403).json({ message: "Not allowed" });
    }
    next();
});

router.get("/my-permissions", people.myPermissions);
router.get("/counts", people.counts);
router.get("/", people.list);

// Admin-only teacher registration
router.post("/teachers", adminOnly, people.createTeacher);

router.get("/:id/permissions", adminOnly, people.getTeacherPermissions);
router.put("/:id/permissions", adminOnly, people.updateTeacherPermissions);
router.patch("/:id/status", adminOnly, people.setStatus);

module.exports = router;