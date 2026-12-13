// backend/src/controllers/auth.controller.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const asyncHandler = require("../lib/asyncHandler");
const { tables, findByEmail, findById } = require("../lib/accounts");
const env = require("../config/env");

const registerSchema = z.object({
    name: z.string().min(2).max(100),
    email: z.string().email().max(150),
    password: z.string().min(8).max(72),
    role: z.enum(["STUDENT"]).default("STUDENT"),
    phone: z.string().max(20).optional(),
    institute: z.string().max(150).optional(),
    targetExam: z.string().max(100).optional(),
    avatarUrl: z.string().optional(),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

const cookieOptions = {
    httpOnly: true,
    secure: env.isProd,
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000,
};

const { maxAge, ...clearCookieOptions } = cookieOptions;

// POST /api/auth/register - APPROVAL OFF, instant login
exports.register = asyncHandler(async(req, res) => {
    const data = registerSchema.parse(req.body);
    const email = data.email.toLowerCase();
    if (await findByEmail(email)) {
        return res.status(409).json({ message: "Email already registered" });
    }
    const passwordHash = await bcrypt.hash(data.password, 10);
    await tables["STUDENT"].create({
        data: {
            name: data.name,
            email,
            passwordHash,
            status: "ACTIVE",
            phone: data.phone || null,
            institute: data.institute || null,
            targetExam: data.targetExam || null,
            avatarUrl: data.avatarUrl || null,
        },
    });
    res.status(201).json({ message: "Account created! You can login now." });
});

// POST /api/auth/login
exports.login = asyncHandler(async(req, res) => {
    const data = loginSchema.parse(req.body);
    const found = await findByEmail(data.email.toLowerCase());
    const ok = found && (await bcrypt.compare(data.password, found.account.passwordHash));
    if (!ok) return res.status(401).json({ message: "Invalid email or password" });
    const { role, account } = found;
    if (account.status === "PENDING") {
        return res.status(403).json({ message: "Account awaiting admin approval" });
    }
    if (account.status === "DEACTIVATED") {
        return res.status(403).json({ message: "Account deactivated" });
    }
    const token = jwt.sign({ id: account.id, role }, env.jwtSecret, {
        expiresIn: env.jwtExpiresIn,
    });
    res.cookie("token", token, cookieOptions);
    res.json({
        token,
        user: { id: account.id, name: account.name, email: account.email, role },
    });
});

// POST /api/auth/logout
exports.logout = (req, res) => {
    res.clearCookie("token", clearCookieOptions);
    res.json({ message: "Logged out" });
};

// GET /api/auth/me
exports.me = asyncHandler(async(req, res) => {
    const account = await findById(req.user.role, req.user.id);
    const { passwordHash, ...profile } = account;
    res.json({ user: {...profile, role: req.user.role } });
});

// POST /api/auth/forgot-password
exports.forgotPassword = asyncHandler(async(req, res) => {
    const email = String(req.body.email || "").toLowerCase().trim();
    if (!email) return res.status(400).json({ message: "Email is required" });
    const found = await findByEmail(email);
    if (!found) return res.json({ message: "If this email exists, reset link sent.", resetLink: null });
    const { role, account } = found;
    const token = jwt.sign({ id: account.id, role, email: account.email, purpose: "reset" },
        env.jwtSecret, { expiresIn: "1h" }
    );
    const link = (process.env.FRONTEND_URL || "http://localhost:3000") + "/reset-password?token=" + token;
    console.log("RESET LINK for", email, "=>", link);
    return res.json({ message: "If this email exists, reset link sent. Check console / email.", resetLink: link });
});

// POST /api/auth/reset-password
exports.resetPassword = asyncHandler(async(req, res) => {
    const token = String(req.body.token || "").trim();
    const password = String(req.body.password || "");
    if (!token || password.length < 8) return res.status(400).json({ message: "Invalid token or password must be 8+ chars" });
    let payload;
    try {
        payload = jwt.verify(token, env.jwtSecret);
    } catch (e) {
        return res.status(400).json({ message: "Link expired or invalid. Request a new one." });
    }
    if (payload.purpose !== "reset") return res.status(400).json({ message: "Invalid reset link." });
    const account = await findById(payload.role, payload.id);
    if (!account || account.email.toLowerCase() !== String(payload.email).toLowerCase()) {
        return res.status(400).json({ message: "Account not found." });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    await tables[payload.role].update({
        where: { id: payload.id },
        data: { passwordHash },
    });
    return res.json({ message: "Password changed. Now login." });
});