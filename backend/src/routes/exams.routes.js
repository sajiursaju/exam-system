const router = require("express").Router();

const exams = require("../controllers/exams.controller");
const questions = require("../controllers/questions.controller");

const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/role");
const {
    requirePermission,
} = require("../lib/teacher-permissions");

const staff = requireRole("ADMIN", "TEACHER");

// Apply a permission check only to teachers.
// Admins and students retain their existing route access.
function teacherPermission(permission) {
    const checkPermission = requirePermission(permission);

    return (req, res, next) => {
        if (req.user && req.user.role !== "TEACHER") {
            return next();
        }

        return checkPermission(req, res, next);
    };
}

router.use(requireAuth);

// ───────────── EXAM VIEW ─────────────

// Students retain their existing access.
// Teachers need EXAMS_VIEW.
router.get(
    "/",
    teacherPermission("EXAMS_VIEW"),
    exams.list
);

// ───────────── CATEGORY WISE RESULTS ─────────────
// IMPORTANT: Must be before /:id, otherwise results is treated as id
router.get(
    "/results",
    staff,
    teacherPermission("EXAMS_VIEW"),
    exams.resultsByCategory
);

router.get(
    "/:id",
    teacherPermission("EXAMS_VIEW"),
    exams.getOne
);

// ───────────── EXAM MANAGEMENT ─────────────

// Only Admin and Teachers can create exams.
// Teachers need EXAMS_CREATE.
router.post(
    "/",
    staff,
    teacherPermission("EXAMS_CREATE"),
    exams.create
);

// Teachers need EXAMS_EDIT.
router.put(
    "/:id",
    staff,
    teacherPermission("EXAMS_EDIT"),
    exams.update
);

// Teachers need EXAMS_DELETE.
router.delete(
    "/:id",
    staff,
    teacherPermission("EXAMS_DELETE"),
    exams.remove
);

// ───────────── QUESTION MANAGEMENT ─────────────

// Teachers need QUESTIONS_MANAGE.
router.get(
    "/:examId/questions",
    staff,
    teacherPermission("QUESTIONS_MANAGE"),
    questions.listByExam
);

router.post(
    "/:examId/questions",
    staff,
    teacherPermission("QUESTIONS_MANAGE"),
    questions.create
);

router.post(
    "/:examId/questions/bulk",
    staff,
    teacherPermission("QUESTIONS_MANAGE"),
    questions.bulkCreate
);

module.exports = router;