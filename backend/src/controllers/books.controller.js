const prisma = require("../lib/prisma");
const asyncHandler = require("../lib/asyncHandler");

// Helper: NEVER send server PDF path / Drive download link to public shop
// Public only needs to know: is it FREE? what is price? what is type?
const publicBook = (book) => {
    if (!book) return null;
    const { pdfFile, pdfPath, pdfUrl, serverPdf, driveLink, ...safe } = book;
    return {
        ...safe,
        // Frontend needs this to decide View / Download button, but NOT the real link
        hasDriveLink: !!driveLink,
        hasPdfFile: !!(pdfFile || pdfPath),
        // Drive link is ONLY for FREE books - free = safe to show
        // For PAID books, Drive link must stay hidden
        driveLink: book.system === "FREE" ? driveLink : undefined,
    };
};

// PUBLIC - Shop sees only Published, NO paid PDF path
const getBooks = asyncHandler(async(req, res) => {
    const books = await prisma.book.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
    });
    res.json({ books: books.map(publicBook) });
});

// ADMIN - Sees All + Draft + Published - admin CAN see file paths
const getAllBooksAdmin = asyncHandler(async(req, res) => {
    const books = await prisma.book.findMany({
        orderBy: { createdAt: "desc" },
    });
    res.json({ books });
});

const getBookById = asyncHandler(async(req, res) => {
    const book = await prisma.book.findUnique({
        where: { id: Number(req.params.id) },
    });
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json({ book: publicBook(book) });
});

const createBook = asyncHandler(async(req, res) => {
    const b = req.body;
    const slug = (b.slug || b.title || 'book').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now();

    // --- YOUR LOGIC: FREE = Drive, PAID = Server ---
    const system = (b.system || "PAID").toUpperCase(); // FREE / PAID
    const isFree = system === "FREE";

    // FREE book: must have Drive link, price must be 0
    // PAID book: must have server PDF file (from multer: req.file), Drive link must be empty
    let driveLink = b.driveLink || b.driveUrl || "";
    let pdfFile = b.pdfFile || b.pdfPath || "";

    // FIX: routes uses upload.fields -> req.files, normalized to req.file in routes
    // Also support direct req.files.pdf / req.files.pdfFile if normalize missed
    let uploadedFile = req.file;
    if (!uploadedFile && req.files) {
        uploadedFile = (req.files.pdf && req.files.pdf[0]) || (req.files.pdfFile && req.files.pdfFile[0]) || undefined;
    }

    // If file uploaded via multer (paid PDF on server)
    if (uploadedFile) {
        // FIX: routes saves to uploads/books, NOT uploads/paid-pdfs
        pdfFile = `/uploads/books/${uploadedFile.filename}`;
        // Paid book must NOT have Drive link
        driveLink = "";
    }

    if (isFree) {
        // Free: force price 0, keep Drive link, no server file needed
        driveLink = driveLink || "";
        pdfFile = "";
    }

    // Cover uploaded as file?
    let coverImage = b.coverImage || "";
    if (req.coverFile) {
        coverImage = `/uploads/covers/${req.coverFile.filename}`;
    } else if (req.files && req.files.cover && req.files.cover[0]) {
        coverImage = `/uploads/covers/${req.files.cover[0].filename}`;
    }

    const book = await prisma.book.create({
        data: {
            title: b.title,
            author: b.author || "",
            category: b.category || "Class 9-10",
            description: b.description || "",
            coverImage: coverImage,
            stock: b.stock !== undefined ? Number(b.stock) : 0,
            pdfPrice: isFree ? 0 : (b.pdfPrice !== "" && b.pdfPrice != null ? Number(b.pdfPrice) : null),
            physicalPrice: b.physicalPrice !== "" && b.physicalPrice != null ? Number(b.physicalPrice) : null,
            isPublished: b.isPublished === true || b.isPublished === "true" || b.isPublished === 1 || b.isPublished === "1",
            system: system, // PAID / FREE
            slug: slug,
            driveLink: driveLink || null,
            pdfFile: pdfFile || null,
        },
    });
    res.status(201).json({ message: "Book created", book });
});

// UPDATE - Draft / Publish / Edit
const updateBook = asyncHandler(async(req, res) => {
    const { id } = req.params;
    const b = req.body;

    const data = {};
    if (b.title !== undefined) data.title = b.title;
    if (b.author !== undefined) data.author = b.author;
    if (b.category !== undefined) data.category = b.category;
    if (b.description !== undefined) data.description = b.description;
    if (b.coverImage !== undefined) data.coverImage = b.coverImage;
    if (b.stock !== undefined) data.stock = Number(b.stock);
    if (b.pdfPrice !== undefined) data.pdfPrice = b.pdfPrice === "" || b.pdfPrice === null ? null : Number(b.pdfPrice);
    if (b.physicalPrice !== undefined) data.physicalPrice = b.physicalPrice === "" || b.physicalPrice === null ? null : Number(b.physicalPrice);
    if (b.isPublished !== undefined) data.isPublished = b.isPublished === true || b.isPublished === "true" || b.isPublished === 1 || b.isPublished === "1";
    if (b.system !== undefined) data.system = String(b.system).toUpperCase();

    // FREE <-> PAID switch
    if (b.driveLink !== undefined) data.driveLink = b.driveLink || null;
    if (b.pdfFile !== undefined && typeof b.pdfFile === "string") data.pdfFile = b.pdfFile || null;

    // FIX: support req.file + req.files both
    let uploadedFile = req.file;
    if (!uploadedFile && req.files) {
        uploadedFile = (req.files.pdf && req.files.pdf[0]) || (req.files.pdfFile && req.files.pdfFile[0]) || undefined;
    }
    if (uploadedFile) {
        data.pdfFile = `/uploads/books/${uploadedFile.filename}`;
        data.driveLink = null; // Paid = no Drive
    }

    // Cover file upload on edit
    if (req.coverFile) {
        data.coverImage = `/uploads/covers/${req.coverFile.filename}`;
    } else if (req.files && req.files.cover && req.files.cover[0]) {
        data.coverImage = `/uploads/covers/${req.files.cover[0].filename}`;
    }

    // If changed to FREE, clear server file, force price 0
    if (data.system === "FREE") {
        data.pdfPrice = 0;
        data.pdfFile = null;
    }

    const book = await prisma.book.update({
        where: { id: Number(id) },
        data,
    });
    res.json({ message: "Book updated", book });
});

// DELETE - Soft delete if has orders
const deleteBook = asyncHandler(async(req, res) => {
    const id = Number(req.params.id);

    const orderCount = await prisma.bookOrderItem.count({
        where: { bookId: id },
    });

    if (orderCount > 0) {
        await prisma.book.update({
            where: { id },
            data: { isPublished: false, stock: 0 },
        });
        return res.json({ message: `Book archived - it has ${orderCount} orders. Hidden from shop.` });
    }

    await prisma.book.delete({ where: { id } });
    res.json({ message: "Book deleted" });
});

const getBookBySlug = asyncHandler(async(req, res) => {
    const slug = req.params.slug;
    let book = null;
    if (!isNaN(Number(slug))) { book = await prisma.book.findUnique({ where: { id: Number(slug) } }); }
    if (!book) { book = await prisma.book.findUnique({ where: { slug: slug } }).catch(() => null); }
    if (!book) {
        const all = await prisma.book.findMany();
        book = all.find(b => b.title && b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug.toLowerCase());
    }
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ book: publicBook(book) });
});

module.exports = { getBooks, getAllBooksAdmin, getBookById, getBookBySlug, createBook, updateBook, deleteBook };