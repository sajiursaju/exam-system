const db = require("../lib/prisma");
const asyncHandler = require("../lib/asyncHandler");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs");

// --- YOUR LOGIC ---
// FREE (Drive) -> View + Download, no payment, no TrxID, total 0, auto-PAID
// PAID PDF (Server) -> View ONLY, no Download, bKash/Nagad/Rocket + TrxID
// PHYSICAL -> Advance (bKash/Nagad/Rocket + TrxID) OR COD (Name+Phone+Address, no TrxID)
// âœ… ALL BOOKS -> Must Sign Up as Student first, so student can track in My Books

function normalizePaymentMethod(raw) {
    const key = String(raw || "").trim().toUpperCase().replace(/[\s_-]/g, "");
    if (key === "BKASH") return "BKASH";
    if (key === "NAGAD") return "NAGAD";
    if (key === "ROCKET") return "ROCKET";
    if (key === "SSLcommerz" || key === "SSLCOMMERZ") return "SSLCOMMERZ";
    if (key === "CASH" || key === "COD" || key === "CASHONDELIVERY") return "COD";
    if (key === "FREE" || key === "FREEB00K" || key === "NO_PAYMENT") return "FREE";
    return null;
}

function calcPrice(book, type) {
    if (book.system === "FREE" && type === "PDF") return 0;
    const base = type === "PDF" ? book.pdfPrice : book.physicalPrice;
    if (base == null) return null;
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

function safeBook(book, orderStatus) {
    if (!book) return null;
    const copy = {};
    const keys = Object.keys(book);
    for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (k === "pdfFile") continue;
        if (k === "driveLink") continue;
        copy[k] = book[k];
    }
    copy.driveLink = book.system === "FREE" ? book.driveLink : undefined;
    copy.hasPdfFile = !!book.pdfFile;
    return copy;
}

function findPdfFile(pdfFile) {
    if (!pdfFile) return null;
    const fileName = String(pdfFile).split("/").pop().split("\\").pop();
    if (!fileName) return null;
    const candidates = [
        path.join(__dirname, "..", "..", "uploads", "books", fileName),
        path.join(__dirname, "..", "..", "uploads", "paid-pdfs", fileName),
        path.join(__dirname, "..", "..", "private_uploads", "books", fileName),
        path.join(__dirname, "..", "..", "uploads", "pdfs", fileName),
        path.join(__dirname, "..", "..", "uploads", fileName),
        path.join(process.cwd(), "uploads", "books", fileName),
        path.join(process.cwd(), "backend", "uploads", "books", fileName),
        path.join(process.cwd(), String(pdfFile)),
        path.join(process.cwd(), "backend", String(pdfFile)),
        path.join(__dirname, "..", "..", String(pdfFile)),
    ];
    for (let i = 0; i < candidates.length; i++) {
        if (fs.existsSync(candidates[i])) return candidates[i];
    }
    return null;
}

async function findDuplicatePdfItem(bookId, studentId, phone) {
    const orderWhere = { status: { in: ["PAID", "PENDING"] } };
    if (studentId) orderWhere.studentId = studentId;
    else if (phone) orderWhere.phone = phone;
    else return null;
    const dup = await db.bookOrderItem.findFirst({
        where: { bookId: bookId, type: "PDF", order: orderWhere },
        include: { order: true, book: true },
    });
    return dup;
}

// âœ… NEW - Find item by viewToken OR by Order ID (for old Order #4)
async function findViewItem(token) {
    let item = await db.bookOrderItem.findUnique({
        where: { viewToken: String(token) },
        include: { order: true, book: true },
    });
    if (item) return item;
    // Fallback: token is Order ID
    const orderId = Number(token);
    if (!isNaN(orderId)) {
        item = await db.bookOrderItem.findFirst({
            where: { orderId: orderId, type: "PDF" },
            include: { order: true, book: true },
        });
        if (item) return item;
    }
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

        let rawItems = [];
        if (Array.isArray(req.body.items) && req.body.items.length > 0) {
            rawItems = req.body.items.map((it) => {
                const qtyRaw = it.qty || it.quantity || 1;
                return { bookId: getBookIdFromItem(it), type: it.type, qty: it.type === "PDF" ? 1 : Math.max(1, Math.floor(Number(qtyRaw))) };
            });
        } else if (bookId && type) {
            const qtyRaw2 = req.body.qty || req.body.quantity || 1;
            rawItems = [{ bookId: Number(bookId), type: type, qty: type === "PDF" ? 1 : Math.max(1, Math.floor(Number(qtyRaw2))) }];
        } else {
            return res.status(400).json({ success: false, message: "No book selected" });
        }

        let total = 0;
        const pricedItems = [];
        let hasPhysical = false;
        let allFree = true;

        for (let idx = 0; idx < rawItems.length; idx++) {
            const ri = rawItems[idx];
            if (!ri.bookId || !ri.type) return res.status(400).json({ success: false, message: "Missing required fields" });
            if (ri.type !== "PDF" && ri.type !== "PHYSICAL") return res.status(400).json({ success: false, message: "Invalid book type" });
            const book = await db.book.findUnique({ where: { id: ri.bookId } });
            if (!book) return res.status(404).json({ success: false, message: "Book not found" });
            if (book.isPublished === false) return res.status(400).json({ success: false, message: "Book is not available" });
            const price = calcPrice(book, ri.type);
            if (price == null) return res.status(400).json({ success: false, message: ri.type + " version not available" });
            if (price > 0) allFree = false;
            if (ri.type === "PHYSICAL") {
                hasPhysical = true;
                if (book.stock < ri.qty) return res.status(400).json({ success: false, message: "Only " + book.stock + " in stock for " + book.title });
            }
            total += price * ri.qty;
            pricedItems.push({ bookId: book.id, type: ri.type, price: price, qty: ri.qty, system: book.system, title: book.title });
        }

        let studentIdEarly = null;
        if (req.user && (req.user.role === "student" || req.user.role === "STUDENT")) {
            studentIdEarly = req.user.id;
        }
        if (!studentIdEarly) {
            return res.status(401).json({
                success: false,
                code: "LOGIN_REQUIRED",
                message: "Please Sign Up as Student first to buy any book. Your book will be saved in My Books so you can track it.",
                redirect: "/register?role=student",
            });
        }

        for (let d = 0; d < pricedItems.length; d++) {
            const pi = pricedItems[d];
            if (pi.type !== "PDF") continue;
            const dup = await findDuplicatePdfItem(pi.bookId, studentIdEarly, phone);
            if (dup) {
                if (dup.order.status === "PAID") {
                    return res.status(400).json({ success: false, code: "ALREADY_PURCHASED", message: "You already bought this PDF: " + (pi.title || "") + ". Go to My Books to view it.", bookId: pi.bookId, orderId: dup.order.id });
                }
                if (dup.order.status === "PENDING") {
                    return res.status(400).json({ success: false, code: "PAYMENT_PENDING", message: "You already ordered this PDF: " + (pi.title || "") + ". Payment is pending for admin approval. Please wait.", bookId: pi.bookId, orderId: dup.order.id });
                }
            }
        }

        let paymentMethod = normalizePaymentMethod(rawPaymentMethod);
        if (allFree && total === 0) paymentMethod = "FREE";
        if (!paymentMethod) return res.status(400).json({ success: false, message: "Invalid payment method. Use BKASH, NAGAD, ROCKET or COD." });
        if (paymentMethod === "COD" && !hasPhysical) return res.status(400).json({ success: false, message: "Cash on Delivery is only for Physical books" });

        if (paymentMethod === "COD") {
            if (!name || !name.trim()) return res.status(400).json({ success: false, message: "Name required for Cash on Delivery" });
            if (!phone || String(phone).replace(/[^0-9]/g, "").length < 11) return res.status(400).json({ success: false, message: "Valid phone number required for Cash on Delivery" });
            if (!address) return res.status(400).json({ success: false, message: "Address required for Cash on Delivery" });
        }
        if (hasPhysical && !address) return res.status(400).json({ success: false, message: "Address required for printed book" });
        if (["BKASH", "NAGAD", "ROCKET", "SSLCOMMERZ"].indexOf(paymentMethod) !== -1 && !transactionIdRaw) {
            return res.status(400).json({ success: false, message: "Transaction ID (TrxID) required for " + paymentMethod });
        }

        const transactionId = paymentMethod === "COD" ? null : paymentMethod === "FREE" ? null : transactionIdRaw;
        let studentId = studentIdEarly;

        const initialStatus = paymentMethod === "FREE" ? "PAID" : "PENDING";
        const dbItems = pricedItems.map((pi) => ({
            bookId: pi.bookId,
            type: pi.type,
            price: pi.price,
            qty: pi.qty,
            downloadToken: paymentMethod === "FREE" && pi.type === "PDF" ? crypto.randomUUID() : null,
            downloadExpiresAt: paymentMethod === "FREE" && pi.type === "PDF" ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null,
            downloadLimit: 3,
            viewToken: pi.type === "PDF" ? crypto.randomUUID() : null,
        }));

        const order = await db.bookOrder.create({
            data: {
                studentId: studentId,
                name: name || "Student",
                phone: phone || null,
                email: email || null,
                address: address || null,
                district: district || null,
                total: total,
                paymentMethod: paymentMethod,
                transactionId: transactionId || null,
                status: initialStatus,
                items: { create: dbItems },
            },
            include: { items: true },
        });

        for (let p = 0; p < pricedItems.length; p++) {
            const pi = pricedItems[p];
            if (pi.type === "PHYSICAL") {
                await db.book.update({ where: { id: pi.bookId }, data: { stock: { decrement: pi.qty } } });
            }
        }

        return res.status(201).json({ success: true, orderId: order.id, total: total, items: pricedItems, status: initialStatus });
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
    const safe = orders.map((o) => ({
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
            const bookSystem = it.book && it.book.system ? it.book.system : "";
            const isFreeBook = bookSystem === "FREE";
            return { id: it.id, orderId: it.orderId, bookId: it.bookId, type: it.type, price: it.price, qty: it.qty, downloadToken: o.status === "PAID" && isFreeBook ? it.downloadToken : null, viewToken: o.status === "PAID" && it.type === "PDF" ? it.viewToken : null, downloadExpiresAt: it.downloadExpiresAt, downloadLimit: it.downloadLimit, downloadCount: it.downloadCount, lastDownloadAt: it.lastDownloadAt, book: safeBook(it.book, o.status) };
        }),
    }));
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
    const old = await db.bookOrder.findUnique({ where: { id: orderId }, include: { items: { include: { book: true } } } });
    if (!old) return res.status(404).json({ success: false, message: "Order not found" });

    if (status === "PAID" && old.status !== "PAID") {
        for (let i = 0; i < old.items.length; i++) {
            const item = old.items[i];
            if (item.type === "PDF") {
                const itemBookSystem = item.book && item.book.system ? item.book.system : "";
                await db.bookOrderItem.update({
                    where: { id: item.id },
                    data: {
                        downloadToken: itemBookSystem === "FREE" ? (item.downloadToken || crypto.randomUUID()) : null,
                        viewToken: item.viewToken || crypto.randomUUID(),
                        downloadExpiresAt: itemBookSystem === "FREE" ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null,
                        downloadCount: 0,
                    },
                });
            }
        }
    }

    if (status === "CANCELLED" && old.status !== "CANCELLED") {
        for (let j = 0; j < old.items.length; j++) {
            const item2 = old.items[j];
            if (item2.type === "PHYSICAL") {
                await db.book.update({ where: { id: item2.bookId }, data: { stock: { increment: item2.qty || 1 } } });
            }
            if (item2.type === "PDF") {
                await db.bookOrderItem.update({ where: { id: item2.id }, data: { downloadToken: null, viewToken: null } });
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
    const bookSystemDl = item.book && item.book.system ? item.book.system : "";
    if (bookSystemDl !== "FREE") return res.status(403).json({ success: false, message: "Paid PDF is View Only, download not allowed" });
    if (item.order.status !== "PAID") return res.status(403).json({ success: false, message: "Payment not verified yet." });
    if (item.downloadCount >= (item.downloadLimit || 3)) return res.status(403).json({ success: false, message: "Download limit reached (3 times)" });
    if (item.downloadExpiresAt && new Date() > item.downloadExpiresAt) return res.status(403).json({ success: false, message: "Download link expired" });
    if (!item.book.pdfFile) return res.status(404).json({ success: false, message: "Use Drive Download button for this free book" });
    const filePath = findPdfFile(item.book.pdfFile);
    if (!filePath) return res.status(404).json({ success: false, message: "PDF file not found on server" });
    await db.bookOrderItem.update({ where: { id: item.id }, data: { downloadCount: { increment: 1 }, lastDownloadAt: new Date() } });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="' + item.book.slug + '.pdf"');
    res.setHeader("Cache-Control", "no-store");
    fs.createReadStream(filePath).pipe(res);
});

// âœ… NEW - Frontend first calls this, gets JSON, NOT PDF stream
const getViewInfo = asyncHandler(async(req, res) => {
            const item = await findViewItem(req.params.token);
            if (!item) return res.status(404).json({ success: false, message: "Link expired" });
            if (req.user && Number(item.order.studentId) !== Number(req.user.id)) return res.status(403).json({ success: false, message: "Not your book" });
                if (item.type !== "PDF") return res.status(403).json({ success: false, message: "This item is not a PDF" });
                if (item.order.status !== "PAID") return res.status(403).json({ success: false, status: item.order.status, message: "Payment not verified yet." });
                const bookSystemView = item.book && item.book.system ? item.book.system : "";
                if (bookSystemView === "FREE") {
                    return res.json({ success: true, title: item.book.title, pdfUrl: item.book.driveLink || "", isDrive: true });
                }
                if (!item.book.pdfFile) return res.status(404).json({ success: false, message: "PDF file not found" });
                const filePath = findPdfFile(item.book.pdfFile);
                if (!filePath) return res.status(404).json({ success: false, message: "PDF file not found on server" });
                // âœ… pdfUrl points to stream route, with same token
                return res.json({
                    success: true,
                    title: item.book.title,
                    pdfUrl: `/api/book-orders/${item.viewToken || item.orderId}/view`,
                    viewToken: item.viewToken,
                    orderId: item.orderId,
                });
            });

        const viewBookPdf = asyncHandler(async(req, res) => {
                    const item = await findViewItem(req.params.token);
                    if (!item) return res.status(404).json({ success: false, message: "Invalid view link" });
                    if (item.type !== "PDF") return res.status(403).json({ success: false, message: "This item is not a PDF" });
                    // âœ… If auth middleware sets req.user, check owner. If no req.user (iframe), still check via token - token itself is secret
                    if (req.user && Number(item.order.studentId) !== Number(req.user.id)) return res.status(403).json({ success: false, message: "Not your book" });
                        if (item.order.status !== "PAID") return res.status(403).json({ success: false, status: item.order.status, message: "Payment not verified yet." });
                        const bookSystemView = item.book && item.book.system ? item.book.system : "";
                        if (bookSystemView === "FREE") {
                            return res.redirect(item.book.driveLink || "/");
                        }
                        if (!item.book.pdfFile) return res.status(404).json({ success: false, message: "PDF file not found" });
                        const filePath = findPdfFile(item.book.pdfFile);
                        if (!filePath) return res.status(404).json({ success: false, message: "PDF file not found on server" }); res.setHeader("Content-Type", "application/pdf"); res.setHeader("Content-Disposition", 'inline; filename="view-only.pdf"'); res.setHeader("Cache-Control", "no-store"); res.setHeader("X-Content-Type-Options", "nosniff"); fs.createReadStream(filePath).pipe(res);
                    });

                module.exports = { createBookOrder: createBookOrder, getMyBookOrders: getMyBookOrders, getAllBookOrders: getAllBookOrders, updateBookOrderStatus: updateBookOrderStatus, downloadBookPdf: downloadBookPdf, viewBookPdf: viewBookPdf, getViewInfo: getViewInfo };
