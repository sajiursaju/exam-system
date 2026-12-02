const router = require("express").Router();
const ctrl = require("../controllers/liveClassController");
const auth = require("../middleware/auth");

function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== "ADMIN") {
        return res.status(403).json({
            message: "Admins only",
        });
    }

    next();
}

// All authenticated users can list active classes.
router.get(
    "/active",
    auth.requireAuth,
    ctrl.listActive
);

// All authenticated users can request a token
// for an existing active classroom.
router.post(
    "/:roomName/token",
    auth.requireAuth,
    ctrl.getJaasToken
);

// Existing admin-only routes remain protected.
router.use(auth.requireAuth);
router.use(requireAdmin);

router.get("/all", ctrl.listAll);
router.post("/", ctrl.create);
router.patch("/:id/close", ctrl.close);
router.delete("/:id", ctrl.remove);

module.exports = router;