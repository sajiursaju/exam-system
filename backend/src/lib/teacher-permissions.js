
const prisma = require("./prisma");

// All permissions that Admin can assign to a teacher.
const PERMISSION_KEYS = [
    "DASHBOARD_VIEW",

    "EXAMS_VIEW",
    "EXAMS_CREATE",
    "EXAMS_EDIT",
    "EXAMS_DELETE",

    "QUESTIONS_MANAGE",

    "STUDENTS_VIEW",

    "LIVE_CLASSES_VIEW",
    "LIVE_CLASSES_MANAGE",

    "MATERIALS_VIEW",
    "MATERIALS_MANAGE",

    "NOTICES_VIEW",
    "NOTICES_MANAGE",

    "PAYMENTS_VIEW",
    "PAYMENTS_MANAGE",

    "SETTINGS_VIEW",
];

// Default access for a teacher without assigned permissions.
const DEFAULT_PERMISSIONS = ["DASHBOARD_VIEW"];

// Backend permission middleware.
// Admin always has full access.
// Teacher must have the requested permission in the database.
function requirePermission(permission) {
    if (!PERMISSION_KEYS.includes(permission)) {
        throw new Error(`Unknown teacher permission: ${permission}`);
    }

    return async function (req, res, next) {
        try {
            if (req.user?.role === "ADMIN") {
                return next();
            }

            if (req.user?.role !== "TEACHER") {
                return res.status(403).json({
                    message: "Access denied",
                });
            }

            const record = await prisma.teacherPermission.findUnique({
                where: {
                    teacherId: req.user.id,
                },
                select: {
                    permissions: true,
                },
            });

            const permissions = Array.isArray(record?.permissions)
                ? record.permissions
                : DEFAULT_PERMISSIONS;

            if (!permissions.includes(permission)) {
                return res.status(403).json({
                    message: "You do not have permission to perform this action",
                    requiredPermission: permission,
                });
            }

            return next();
        } catch (error) {
            return next(error);
        }
    };
}

module.exports = {
    PERMISSION_KEYS,
    DEFAULT_PERMISSIONS,
    requirePermission,
};
