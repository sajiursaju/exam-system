// src/controllers/bookOrders.controller.js
const prisma = require("../lib/prisma");
const asyncHandler = require("../lib/asyncHandler");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs");

function calcPrice(book, type) {
    const base = type === "PDF" ? book.pdfPrice : book.physicalPrice;
    if (!base) return null;
    if (book.offerActive && book.discountPercent > 0) {
        return Math.round(base - (base * book.discountPercent) / 100);
    }
    return base;
}

const createBookOrder = asyncHandler(async(req, res) => {
    const { bookId, type, name, phone, email, address, district, paymentMethod } = req.body;
    const transactionId = req.body.transactionId || req.body.trxId || null;
    const itemsInput = req.body.items || null;

    if (!phone || !paymentMethod) {
        return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    let rawItems = [];
    if (Array.isArray(itemsInput) && itemsInput.length > 0) {
        rawItems = itemsInput.map((it) => ({
            bookId: Number(it.bookId || it.book?.id || it.id),
            type: it.type,
            qty: it.type === "PDF" ? 1 : Math.max(1, Math.floor(Number(it.qty || it.quantity || 1))),
        }));
    } else if (bookId && type) {
        rawItems = [{
            bookId: Number(bookId),
            type,
            qty: type === "PDF" ? 1 : Math.max(1, Math.floor(Number(req.body.qty || req.body.quantity || 1))),
        }];
    } else {
        return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    let total = 0;
    const pricedItems = [];
    for (const ri of rawItems) {
        if (!ri.bookId || !ri.type) return res.status(400).json({ success: false, message: "Missing required fields" });
        const book = await prisma.book.findUnique({ where: { id: ri.bookId } });
        if (!book) return res.status(404).json({ success: false, message: "Book not found" });
        if (!book.isActive) return res.status(400).json({ success: false, message: "Book is not available" });
        const price = calcPrice(book, ri.type);
        if (!price) return res.status(400).json({ success: false, message: `${ri.type} version not available` });
        if (ri.type === "PHYSICAL") {
            if (!address) return res.status(400).json({ success: false, message: "Address required for printed book" });
            if (book.stock < ri.qty) return res.status(400).json({ success: false, message: `Only ${book.stock} in stock for ${book.title}, you asked for ${ri.qty}` });
        }
        total += price * ri.qty;
        pricedItems.push({ bookId: book.id, type: ri.type, price, qty: ri.qty });
    }

    let studentId = null;
    if (req.user && (req.user.role === "student" || req.user.role === "STUDENT")) {
        studentId = req.user.id;
    }

    // NO qty in Prisma - expand Physical qty 3 into 3 items, each 1 copy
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

    const order = await prisma.bookOrder.create({
        data: {
            studentId,
            name: name || "Student",
            phone,
            email: email || null,
            address: address || null,
            district: district || null,
            total,
            paymentMethod,
            transactionId: transactionId || null,
            status: "PENDING",
            items: { create: dbItems },
        },
        include: { items: true },
    });

    for (const pi of pricedItems) {
        if (pi.type === "PHYSICAL") {
            await prisma.book.update({ where: { id: pi.bookId }, data: { stock: { decrement: pi.qty } } });
        }
    }

    res.status(201).json({ success: true, orderId: order.id, total, items: pricedItems });
});

const getMyBookOrders = asyncHandler(async(req, res) => {
    const orders = await prisma.bookOrder.findMany({
        where: { studentId: req.user.id },
        orderBy: { createdAt: "desc" },
        include: { items: { include: { book: true } } },
    });
    const safe = orders.map((o) => ({
        ...o,
        items: o.items.map((it) => ({
            ...it,
            downloadToken: o.status === "PAID" ? it.downloadToken : null,
        })),
    }));
    res.json({ success: true, orders: safe });
});

const getAllBookOrders = asyncHandler(async(req, res) => {
    const orders = await prisma.bookOrder.findMany({
        orderBy: { createdAt: "desc" },
        include: { items: { include: { book: true } }, student: { select: { id: true, name: true, email: true } } },
    });
    res.json({ success: true, orders });
});

const updateBookOrderStatus = asyncHandler(async(req, res) => {
    const { status, trackingId, courierName } = req.body;
    const orderId = Number(req.params.id);

    const old = await prisma.bookOrder.findUnique({
        where: { id: orderId },
        include: { items: true },
    });
    if (!old) return res.status(404).json({ success: false, message: "Order not found" });

    if (status === "PAID" && old.status !== "PAID") {
        for (const item of old.items) {
            if (item.type === "PDF" && !item.downloadToken) {
                await prisma.bookOrderItem.update({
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
                // Each db item = 1 copy, so +1 per item
                await prisma.book.update({ where: { id: item.bookId }, data: { stock: { increment: 1 } } });
            }
            if (item.type === "PDF") {
                await prisma.bookOrderItem.update({ where: { id: item.id }, data: { downloadToken: null } });
            }
        }
    }

    const order = await prisma.bookOrder.update({
        where: { id: orderId },
        data: { status, trackingId: trackingId ?? undefined, courierName: courierName ?? undefined },
        include: { items: { include: { book: true } } },
    });
    res.json({ success: true, order });
});

const downloadBookPdf = asyncHandler(async(req, res) => {
    const item = await prisma.bookOrderItem.findUnique({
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

    await prisma.bookOrderItem.update({
        where: { id: item.id },
        data: { downloadCount: { increment: 1 }, lastDownloadAt: new Date() },
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${item.book.slug}.pdf"`);
    res.setHeader("Cache-Control", "no-store");
    fs.createReadStream(filePath).pipe(res);
});

module.exports = { createBookOrder, getMyBookOrders, getAllBookOrders, updateBookOrderStatus, downloadBookPdf };
