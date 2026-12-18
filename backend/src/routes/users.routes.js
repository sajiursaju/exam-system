// backend/src/routes/users.routes.js
const express = require("express");
const router = express.Router();
const usersController = require("../controllers/users.controller");
const { requireAuth } = require("../middleware/auth");

function adminOnly(req, res, next) {
    if (!req.user || req.user.role !== "ADMIN") {
        return res.status(403).json({ message: "Admins only" });
    }
    next();
}

// All routes here require a logged-in admin
router.use(requireAuth);
router.use(adminOnly);

// GET /api/users
router.get("/", usersController.list);

// GET /api/users/download
router.get("/download", usersController.download);

// PATCH /api/users/:id/status
router.patch("/:id/status", usersController.setStatus);

// DELETE /api/users/:id
router.delete("/:id", usersController.remove);

module.exports = router;