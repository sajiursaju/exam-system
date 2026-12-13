const prisma = require("../lib/prisma");
const asyncHandler = require("../lib/asyncHandler");
const { z } = require("zod");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { getJaasConfig } = require("../config/jaas");

const createSchema = z.object({
    title: z.string().trim().min(2).max(200),
});

function generateRoomName(title) {
    const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 30);

    const unique = crypto.randomBytes(4).toString("hex");

    return `mentormainul-${slug}-${unique}`;
}

// Admin: Create a live class room
exports.create = asyncHandler(async(req, res) => {
    const parsed = createSchema.safeParse(req.body);

    if (!parsed.success) {
        return res.status(400).json({
            message: "Invalid data",
            errors: parsed.error.flatten(),
        });
    }

    const roomName = generateRoomName(parsed.data.title);

    const liveClass = await prisma.liveClass.create({
        data: {
            title: parsed.data.title,
            roomName,
            isActive: true,
        },
    });

    res.status(201).json({
        message: "Live class created",
        liveClass,
    });
});

// Authenticated users: Generate a JaaS JWT
exports.getJaasToken = asyncHandler(async(req, res) => {
    const { roomName } = req.params;

    if (!roomName || typeof roomName !== "string") {
        return res.status(400).json({
            message: "Invalid room name",
        });
    }

    const allowedRoles = ["ADMIN", "TEACHER", "STUDENT"];

    if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
            message: "You are not allowed to join live classes",
        });
    }

    // Only active rooms can be joined.
    const liveClass = await prisma.liveClass.findFirst({
        where: {
            roomName,
            isActive: true,
        },
    });

    if (!liveClass) {
        return res.status(404).json({
            message: "Active live class not found",
        });
    }

    const jaas = getJaasConfig();

    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + 10 * 60;

    const isModerator =
        req.user.role === "ADMIN" ||
        req.user.role === "TEACHER";

    const payload = {
        aud: "jitsi",
        iss: "chat",
        sub: jaas.appId,

        room: liveClass.roomName,

        iat: now,
        nbf: now - 5,
        exp: expiresAt,

        context: {
            user: {
                id: String(req.user.id),
                name: req.user.name || "Classroom User",
                email: req.user.email || "",
                avatar: "",
                moderator: isModerator ? "true" : "false",
            },
        },
    };

    const token = jwt.sign(payload, jaas.privateKey, {
        algorithm: "RS256",
        header: {
            kid: jaas.apiKeyId,
            typ: "JWT",
        },
    });

    res.set("Cache-Control", "no-store");

    return res.json({
        token,
        domain: jaas.domain,
        appId: jaas.appId,
        roomName: `${jaas.appId}/${liveClass.roomName}`,
        expiresAt,
        moderator: isModerator,
    });
});

// Authenticated users: List active classes
exports.listActive = asyncHandler(async(req, res) => {
    const classes = await prisma.liveClass.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
    });

    res.json(classes);
});

// Admin: List all classes
exports.listAll = asyncHandler(async(req, res) => {
    const classes = await prisma.liveClass.findMany({
        orderBy: { createdAt: "desc" },
    });

    res.json(classes);
});

// Admin: Close a live class
exports.close = asyncHandler(async(req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            message: "Invalid class ID",
        });
    }

    const existing = await prisma.liveClass.findUnique({
        where: { id },
    });

    if (!existing) {
        return res.status(404).json({
            message: "Live class not found",
        });
    }

    const liveClass = await prisma.liveClass.update({
        where: { id },
        data: { isActive: false },
    });

    res.json({
        message: "Live class closed",
        liveClass,
    });
});

// Admin: Delete a live class record
exports.remove = asyncHandler(async(req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            message: "Invalid class ID",
        });
    }

    const existing = await prisma.liveClass.findUnique({
        where: { id },
    });

    if (!existing) {
        return res.status(404).json({
            message: "Live class not found",
        });
    }

    await prisma.liveClass.delete({
        where: { id },
    });

    res.json({
        message: "Live class deleted",
    });
});
