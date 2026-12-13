const prisma = require("../lib/prisma");
const asyncHandler = require("../lib/asyncHandler");

// PUBLIC - Shop sees only Published
const getBooks = asyncHandler(async(req, res) => {
    const books = await prisma.book.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
    });
    res.json({ books });
});

// ADMIN - Sees All + Draft + Published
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
    res.json({ book });
});

const createBook = asyncHandler(async(req, res) => {
    const b = req.body;
    const slug = (b.slug || b.title || 'book').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') + '-' + Date.now();
  const book = await prisma.book.create({
        data: {
            title: b.title,
            author: b.author || "",
            category: b.category || "Class 9-10",
            description: b.description || "",
            coverImage: b.coverImage || "",
            stock: b.stock !== undefined ? Number(b.stock) : 0,
            pdfPrice: b.pdfPrice !== "" && b.pdfPrice != null ? Number(b.pdfPrice) : null,
            physicalPrice: b.physicalPrice !== "" && b.physicalPrice != null ? Number(b.physicalPrice) : null,
            isPublished: b.isPublished === true || b.isPublished === "true" || b.isPublished === 1 || b.isPublished === "1",
            system: b.system || "PAID",
      slug: slug, // PAID / FREE
        },
    });
    res.status(201).json({ message: "Book created", book });
});

// UPDATE - Draft / Publish / Edit - THIS FIXES YOUR ERROR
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
    if (b.system !== undefined) data.system = b.system;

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
        // Can't hard delete - archive it
        await prisma.book.update({
            where: { id },
            data: { isPublished: false, stock: 0 },
        });
        return res.json({ message: `Book archived - it has ${orderCount} orders. Hidden from shop.` });
    }

    await prisma.book.delete({ where: { id } });
    res.json({ message: "Book deleted" });
});


const getBookBySlug = asyncHandler(async (req,res)=>{
  const slug=req.params.slug;
  let book=null;
  if(!isNaN(Number(slug))){ book=await prisma.book.findUnique({where:{id:Number(slug)}}); }
  if(!book){ const all=await prisma.book.findMany(); book=all.find(b=>b.title && b.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')===slug.toLowerCase()); }
  if(!book) return res.status(404).json({message:'Book not found'});
  res.json({book});
});
module.exports = { getBooks, getAllBooksAdmin, getBookById, getBookBySlug, createBook, updateBook, deleteBook };