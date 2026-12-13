// src/controllers/bookOrders.controller.js
const db = require("../lib/" + "prisma");
const asyncHandler = require("../lib/asyncHandler");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs");

// --- AUTO-FIND real enum from schema.prisma ---
function getCashMethod() {
    try {
        const p1 = path.join(__dirname, "..", "..", "prisma", "schema.prisma");
        const p2 = path.join(__dirname, "..", "..", "backend", "prisma", "schema.prisma");
        let text = "";
        if (fs.existsSync(p1)) text = fs.readFileSync(p1, "utf8");
        else if (fs.existsSync(p2)) text = fs.readFileSync(p2, "utf8");
        else return "BKASH";
        const start = text.indexOf("enum BookPaymentMethod");
        if (start === -1) return "BKASH";
        const open = text.indexOf("{", start);
        const close = text.indexOf("}", open);
        const inside = text.slice(open + 1, close);
        const lines = inside.split("\n");
        const values = [];
        for (let i = 0; i < lines.length; i++) {
            const l = lines[i].trim();
            if (!l) continue;
            if (l.startsWith("//")) continue;
            if (l.startsWith("#")) continue;
            const first = l.split(" ")[0];
            if (first) values.push(first);
        }
        console.log("REAL BookPaymentMethod values:", values);
        for (let j = 0; j < values.length; j++) {
            const up = values[j].toUpperCase();
            if (up !== "BKASH" && up !== "NAGAD") return values[j];
        }
        return "BKASH";
    } catch (e) {
        console.log("Enum read failed", e.message);
        return "BKASH";
    }
}

const CASH_METHOD = getCashMethod();
console.log("Using CASH_METHOD =", CASH_METHOD);

function normalizePaymentMethod(raw) {
    const key = String(raw || "").trim().toUpperCase().replace(/[\s_-]/g, "");
    if (key === "BKASH") return "BKASH";
    if (key === "NAGAD") return "NAGAD";
    if (key === "CASH" || key === "COD" || key === "CASHONDELIVERY") return CASH_METHOD;
    return null;
}

function calcPrice(book, type) {
    const base = type === "PDF" ? book.pdfPrice : book.physicalPrice;
    if (!base) return null;
    if (book.offerActive && book.discountPercent > 0) {
        return Math.round(base - (base * book.discountPercent) / 100);
    }
    return base;
}

function getBookIdFromItem(it) {
    if (it.bookId) return Number(it.bookId);
    if (it.book && it.book.id) return Number(it.book.id);
    if (it.id) return Number(it.id);
    return null;
}

const createBookOrder = asyncHandler(async(req, res) => {
    try {
        const bookId = req.body.bookId;
        const type = req.body.type;
        const name = req.body.name;
        const phone = req.body.phone;
        const email = req.body.email;
        const address = req.body.address;
        const district = req.body.district;
        const rawPaymentMethod = req.body.paymentMethod;
        const transactionIdRaw = req.body.transactionId || req.body.trxId || null;

        // --- GUARD 1: Payment method whitelist - anyone tries HACK, stop here, no crash ---
        const paymentMethod = normalizePaymentMethod(rawPaymentMethod);
        if (!paymentMethod) {
            return res.status(400).json({ success: false, message: "Invalid payment method. Use BKASH, NAGAD or CASH only." });
        }

        // --- GUARD 2: Phone ---
        if (!phone || String(phone).replace(/[^0-9]/g, "").length < 11) {
            return res.status(400).json({ success: false, message: "Valid phone number required" });
        }

        // --- GUARD 3: TrxID for BKASH / NAGAD ---
        if (paymentMethod !== CASH_METHOD && !transactionIdRaw) {
            return res.status(400).json({ success: false, message: "Transaction ID (TrxID) required for BKASH / NAGAD" });
        }
        const transactionId = paymentMethod === CASH_METHOD ? "CASH" : transactionIdRaw;

        // --- GUARD 4: Items ---
        let rawItems = [];
        if (Array.isArray(req.body.items) && req.body.items.length > 0) {
            rawItems = req.body.items.map((it) => {
                const qtyRaw = it.qty || it.quantity || 1;
                return {
                    bookId: getBookIdFromItem(it),
                    type: it.type,
                    qty: it.type === "PDF" ? 1 : Math.max(1, Math.floor(Number(qtyRaw))),
                };
            });
        } else if (bookId && type) {
            const qtyRaw2 = req.body.qty || req.body.quantity || 1;
            rawItems = [{
                bookId: Number(bookId),
                type: type,
                qty: type === "PDF" ? 1 : Math.max(1, Math.floor(Number(qtyRaw2))),
            }];
        } else {
            return res.status(400).json({ success: false, message: "No book selected" });
        }

        let total = 0;
        const pricedItems = [];
        for (const ri of rawItems) {
            if (!ri.bookId || !ri.type) return res.status(400).json({ success: false, message: "Missing required fields" });
            if (ri.type !== "PDF" && ri.type !== "PHYSICAL") return res.status(400).json({ success: false, message: "Invalid book type" });
            const book = await db.book.findUnique({ where: { id: ri.bookId } });
            if (!book) return res.status(404).json({ success: false, message: "Book not found" });
            if (!book.isActive) return res.status(400).json({ success: false, message: "Book is not available" });
            const price = calcPrice(book, ri.type);
            if (!price) return res.status(400).json({ success: false, message: ri.type + " version not available" });
            if (ri.type === "PHYSICAL") {
                if (!address) return res.status(400).json({ success: false, message: "Address required for printed book" });
                if (book.stock < ri.qty) return res.status(400).json({ success: false, message: "Only " + book.stock + " in stock for " + book.title + ", you asked for " + ri.qty });
            }
            total += price * ri.qty;
            pricedItems.push({ bookId: book.id, type: ri.type, price: price, qty: ri.qty });
        }

        let studentId = null;
        if (req.user && (req.user.role === "student" || req.user.role === "STUDENT")) {
            studentId = req.user.id;
        }

        const dbItems = [];
        for (const pi of pricedItems) {
            for (let i = 0; i < pi.qty; i++) {
                dbItems.push({
                    bookId: pi.bookId,
                    type: pi.type,
                    price: pi.price,
                    downloadToken: null,
                    downloadExpiresAt: null,
                    downloadLimit: 3,
                });
            }
        }

        const order = await db.bookOrder.create({
            data: {
                studentId: studentId,
                name: name || "Student",
                phone: phone,
                email: email || null,
                address: address || null,
                district: district || null,
                total: total,
                paymentMethod: paymentMethod,
                transactionId: transactionId || null,
                status: "PENDING",
                items: { create: dbItems },
            },
            include: { items: true },
        });

        for (const pi of pricedItems) {
            if (pi.type === "PHYSICAL") {
                await db.book.update({ where: { id: pi.bookId }, data: { stock: { decrement: pi.qty } } });
            }
        }

        return res.status(201).json({ success: true, orderId: order.id, total: total, items: pricedItems });
    } catch (err) {
        console.log("createBookOrder error:", err.message);
        return res.status(400).json({ success: false, message: "Order failed: " + err.message });
    }
});

const getMyBookOrders = asyncHandler(async(req, res) => {
    const orders = await db.bookOrder.findMany({
        where: { studentId: req.user.id },
        orderBy: { createdAt: "desc" },
        include: { items: { include: { book: true } } },
    });
    const safe = orders.map((o) => {
        return {
            id: o.id,
            studentId: o.studentId,
            name: o.name,
            phone: o.phone,
            email: o.email,
            address: o.address,
            district: o.district,
            total: o.total,
            paymentMethod: o.paymentMethod,
            transactionId: o.transactionId,
            status: o.status,
            createdAt: o.createdAt,
            updatedAt: o.updatedAt,
            items: o.items.map((it) => {
                return {
                    id: it.id,
                    orderId: it.orderId,
                    bookId: it.bookId,
                    type: it.type,
                    price: it.price,
                    downloadToken: o.status === "PAID" ? it.downloadToken : null,
                    downloadExpiresAt: it.downloadExpiresAt,
                    downloadLimit: it.downloadLimit,
                    downloadCount: it.downloadCount,
                    lastDownloadAt: it.lastDownloadAt,
                    book: it.book,
                };
            }),
        };
    });
    res.json({ success: true, orders: safe });
});

const getAllBookOrders = asyncHandler(async(req, res) => {
    const orders = await db.bookOrder.findMany({
        orderBy: { createdAt: "desc" },
        include: { items: { include: { book: true } }, student: { select: { id: true, name: true, email: true } } },
    });
    res.json({ success: true, orders: orders });
});

const updateBookOrderStatus = asyncHandler(async(req, res) => {
    const status = req.body.status;
    const trackingId = req.body.trackingId;
    const courierName = req.body.courierName;
    const orderId = Number(req.params.id);
    const old = await db.bookOrder.findUnique({
        where: { id: orderId },
        include: { items: true },
    });
    if (!old) return res.status(404).json({ success: false, message: "Order not found" });

    if (status === "PAID" && old.status !== "PAID") {
        for (const item of old.items) {
            if (item.type === "PDF" && !item.downloadToken) {
                await db.bookOrderItem.update({
                    where: { id: item.id },
                    data: {
                        downloadToken: crypto.randomUUID(),
                        downloadExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                        downloadCount: 0,
                    },
                });
            }
        }
    }

    if (status === "CANCELLED" && old.status !== "CANCELLED") {
        for (const item of old.items) {
            if (item.type === "PHYSICAL") {
                await db.book.update({ where: { id: item.bookId }, data: { stock: { increment: 1 } } });
            }
            if (item.type === "PDF") {
                await db.bookOrderItem.update({ where: { id: item.id }, data: { downloadToken: null } });
            }
        }
    }

    const updateData = { status: status };
    if (trackingId) updateData.trackingId = trackingId;
    if (courierName) updateData.courierName = courierName;

    const order = await db.bookOrder.update({
        where: { id: orderId },
        data: updateData,
        include: { items: { include: { book: true } } },
    });
    res.json({ success: true, order: order });
});

const downloadBookPdf = asyncHandler(async(req, res) => {
    const item = await db.bookOrderItem.findUnique({
        where: { downloadToken: req.params.token },
        include: { order: true, book: true },
    });

    if (!item) return res.status(404).json({ success: false, message: "Invalid download link" });
    if (item.type !== "PDF") return res.status(403).json({ success: false, message: "This item is not a PDF" });
    if (item.order.status !== "PAID") return res.status(403).json({ success: false, message: "Payment not verified yet. Wait for admin approval." });
    if (item.downloadCount >= (item.downloadLimit || 3)) return res.status(403).json({ success: false, message: "Download limit reached (3 times)" });
    if (item.downloadExpiresAt && new Date() > item.downloadExpiresAt) return res.status(403).json({ success: false, message: "Download link expired" });
    if (!item.book.pdfFileName) return res.status(404).json({ success: false, message: "PDF file not found" });

    const p1 = path.join(__dirname, "..", "..", "private_uploads", "books", item.book.pdfFileName);
    const p2 = path.join(__dirname, "..", "..", "uploads", "pdfs", item.book.pdfFileName);
    const p3 = path.join(__dirname, "..", "..", "uploads", item.book.pdfFileName);
    const filePath = [p1, p2, p3].find((p) => fs.existsSync(p));
    if (!filePath) return res.status(404).json({ success: false, message: "PDF file not found on server" });

    await db.bookOrderItem.update({
        where: { id: item.id },
        data: { downloadCount: { increment: 1 }, lastDownloadAt: new Date() },
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'inline; filename="' + item.book.slug + '.pdf"');
    res.setHeader("Cache-Control", "no-store");
    fs.createReadStream(filePath).pipe(res);
});

module.exports = { createBookOrder: createBookOrder, getMyBookOrders: getMyBookOrders, getAllBookOrders: getAllBookOrders, updateBookOrderStatus: updateBookOrderStatus, downloadBookPdf: downloadBookPdf };