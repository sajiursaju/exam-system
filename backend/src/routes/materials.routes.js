
const router = require("express").Router();

const ctrl = require("../controllers/materials.controller");

const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/role");
const { uploadPdf } = require("../middleware/materialUpload");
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

router.use(requireAuth);

// View materials:
// Students retain existing access.
// Teachers need MATERIALS_VIEW.
router.get(
    "/",
    teacherPermission("MATERIALS_VIEW"),
    ctrl.list
);

router.get(
    "/:id/download",
    teacherPermission("MATERIALS_VIEW"),
    ctrl.download
);

// Upload materials:
// Admin or a teacher with MATERIALS_MANAGE.
router.post(
    "/",
    staff,
    teacherPermission("MATERIALS_MANAGE"),
    uploadPdf,
    ctrl.create
);

// Delete materials:
// Admin or a teacher with MATERIALS_MANAGE.
router.delete(
    "/:id",
    staff,
    teacherPermission("MATERIALS_MANAGE"),
    ctrl.remove
);

module.exports = router;
