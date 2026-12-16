const jwt = require("jsonwebtoken");
const { findById } = require("../lib/accounts");
const env = require("../config/env");

async function requireAuth(req, res, next) {
    try {
        let token = "";
        const authHeader = req.headers.authorization || req.headers.Authorization || "";
        if (authHeader && authHeader.startsWith("Bearer ")) {
            token = authHeader.slice(7).trim();
        } else if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        } else if (req.cookies && req.cookies.accessToken) {
            token = req.cookies.accessToken;
        }
        if (!token) return res.status(401).json({ message: "Not authenticated" });
        const payload = jwt.verify(token, env.jwtSecret);
        const account = await findById(payload.role, payload.id);
        if (!account || account.status !== "ACTIVE") {
            return res.status(401).json({ message: "Account not active" });
        }
        req.user = {
            id: account.id,
            name: account.name,
            email: account.email,
            role: payload.role,
            status: account.status,
        };
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired session" });
    }
}

module.exports = { requireAuth };