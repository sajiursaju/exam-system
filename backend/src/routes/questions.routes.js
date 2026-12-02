
const router = require("express").Router();

const ctrl = require("../controllers/questions.controller");

const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/role");
const {
    requirePermission,
} = require("../lib/teacher-permissions");

const staff = requireRole("ADMIN", "TEACHER");

function teacherPermission(permission) {
    const checkPermission = requirePermission(permission);

    return (req, res, next) => {
        if (req.user?.role !== "TEACHER") {
            return next();
        }

        return checkPermission(req, res, next);
    };
}

router.use(requireAuth, staff);

// Update question: Teacher needs QUESTIONS_MANAGE.
router.put(
    "/:id",
    teacherPermission("QUESTIONS_MANAGE"),
    ctrl.update
);

// Delete question: Teacher needs QUESTIONS_MANAGE.
router.delete(
    "/:id",
    teacherPermission("QUESTIONS_MANAGE"),
    ctrl.remove
);

module.exports = router;
