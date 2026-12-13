"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

type Book = {
  id: number;
  title: string;
  slug?: string;
  author?: string;
  price?: number;
  pdfPrice?: number;
  physicalPrice?: number;
  type?: string;
  format?: string;
  category: string;
  cover?: string;
  coverUrl?: string;
  coverImage?: string;
  image?: string;
  imageUrl?: string;
  thumbnail?: string;
  driveLink?: string;
  driveFileId?: string;
  pages?: number;
  pageCount?: number;
  stock?: number;
  system?: string;
};

export default function BooksPage() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [toast, setToast] = useState("");
  const [addedId, setAddedId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data: any = await api("/books");
        const list = data?.books || data?.data || (Array.isArray(data) ? data : []);
        setBooks(list);
      } catch {
        setBooks([]);
      }
    }
    load();
  }, []);

  function getCover(book: Book): string {
    // 1. coverImage first - Admin saves here
    const raw = book.coverImage || book.cover || book.coverUrl || book.image || book.imageUrl || book.thumbnail || "";
    if (raw) {
      if (raw.includes("drive.google.com")) {
        const m = raw.match(/\/d\/([^/]+)/) || raw.match(/id=([^&]+)/);
        if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1000`;
      }
      if (raw.startsWith("/uploads") || raw.startsWith("uploads")) {
        const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
        return raw.startsWith("/") ? `${base}${raw}` : `${base}/${raw}`;
      }
      return raw;
    }
    if (book.driveFileId) return `https://drive.google.com/thumbnail?id=${book.driveFileId}&sz=w1000`;
    if (book.driveLink) {
      const m = book.driveLink.match(/\/d\/([^/]+)/) || book.driveLink.match(/id=([^&]+)/);
      if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1000`;
    }
    return "";
  }

  // FIXED: Physical = physicalPrice > 0. Everything else = PDF.
  function isPhysical(book: Book): boolean {
    return book.physicalPrice != null && Number(book.physicalPrice) > 0;
  }
  function isPDF(book: Book): boolean {
    return !isPhysical(book);
  }

  function getPrice(book: Book): number {
    if (isPhysical(book)) return Number(book.physicalPrice) || 0;
    if (book.pdfPrice !== undefined && book.pdfPrice !== null) return Number(book.pdfPrice) || 0;
    return Number(book.price) || 0;
  }

  function getPages(book: Book): number {
    return Number(book.pages ?? book.pageCount ?? 0) || 0;
  }

  function handleAddToCart(book: Book, e: React.MouseEvent) {
    e.stopPropagation();
    const price = getPrice(book);
    const cover = getCover(book);
    const physical = isPhysical(book);
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existing = cart.find((it: any) => String(it.id) === String(book.id) && it.type === (physical ? "PHYSICAL" : "PDF"));
    if (existing) {
      if (existing.type !== "PDF") existing.qty += 1;
      setToast(`${book.title} already in cart`);
    } else {
      cart.push({
        id: book.id,
        slug: book.slug || book.id,
        title: book.title,
        author: book.author,
        price: price,
        type: physical ? "PHYSICAL" : "PDF",
        category: book.category,
        cover: cover,
        image: cover,
        coverUrl: cover,
        pages: getPages(book),
        qty: 1,
      });
      setToast(`${book.title} added to cart!`);
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
    setAddedId(book.id);
    setTimeout(() => setAddedId(null), 1200);
    setTimeout(() => setToast(""), 3000);
  }

  const categories = ["All", ...Array.from(new Set(books.map((b) => b.category).filter(Boolean)))];

  const filtered = books.filter((b) => {
    if (categoryFilter !== "All" && b.category !== categoryFilter) return false;
    if (typeFilter === "PDF" && !isPDF(b)) return false;
    if (typeFilter === "Physical Book" && isPDF(b)) return false;
    if (search && !b.title.toLowerCase().includes(search.toLowerCase()) && !(b.author || "").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function coverGradient(cat: string) {
    const c = (cat || "").toLowerCase();
    if (c.includes("bcs")) return "from-slate-900 via-teal-800 to-teal-600";
    if (c.includes("nursing")) return "from-pink-900 via-rose-700 to-rose-500";
    if (c.includes("hsc")) return "from-indigo-900 via-blue-800 to-sky-600";
    if (c.includes("admission")) return "from-amber-900 via-orange-700 to-amber-500";
    if (c.includes("bank")) return "from-emerald-900 via-green-700 to-emerald-500";
    return "from-teal-900 via-teal-700 to-cyan-600";
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-black">📚 Book Store</h1>
      <p className="mt-1 text-sm text-slate-500">All books - PDF & Physical</p>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="🔍 Search book / author..."
        className="mt-5 w-full rounded-full border border-slate-200 px-5 py-3 text-sm outline-none focus:border-teal-600"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button key={c} onClick={() => setCategoryFilter(c)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${categoryFilter === c ? "bg-teal-800 text-white" : "bg-slate-100 text-slate-600"}`}>
            {c}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2">
        {["All Types", "PDF", "Physical Book"].map((t) => (
          <button key={t} onClick={() => setTypeFilter(t)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${typeFilter === t ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>
            {t}
          </button>
        ))}
        <span className="text-xs text-slate-400">{filtered.length} books found</span>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {filtered.map((book) => {
          const price = getPrice(book);
          const cover = getCover(book);
          const pages = getPages(book);
          const pdf = isPDF(book);
          const physical = !pdf;
          return (
            <div key={book.id} className="group overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div onClick={() => router.push(`/books/${book.slug || book.id}`)} className="relative cursor-pointer overflow-hidden bg-slate-100">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cover} alt={book.title} className="h-40 w-full object-cover transition group-hover:scale-105" />
                ) : (
                  <div className={`relative flex h-40 w-full flex-col justify-between bg-gradient-to-br ${coverGradient(book.category)} p-3 text-white`}>
                    <div className="relative flex items-start justify-between">
                      <span className="max-w-[80%] truncate rounded-full bg-white/20 px-2 py-0.5 text- font-bold uppercase">{book.category}</span>
                      <span className="text-lg">{pdf ? "📄" : "📖"}</span>
                    </div>
                    <div className="relative">
                      <h3 className="line-clamp-2 text-sm font-black leading-tight">{book.title}</h3>
                      <p className="mt-0.5 truncate text-xs text-white/80">by {book.author || "Mr Exam Mentor"}</p>
                      <div className="mt-2 h-0.5 w-7 rounded-full bg-amber-400" />
                      <p className="mt-1.5 text- font-bold uppercase tracking-wider text-amber-300">{pages ? `${pages} Pages • ` : ""}{pdf ? "PDF Edition" : "Physical Book"}</p>
                    </div>
                    <div className="relative flex items-center justify-between text- text-white/80">
                      <span className="font-bold">MR EXAM MENTOR</span>
                      <span className="rounded-full bg-white px-1.5 py-0.5 text- font-black text-slate-900">৳{price}</span>
                    </div>
                  </div>
                )}
                <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text- font-bold uppercase text-white">{book.category}</span>
                {/* STOCK - ONLY FOR PHYSICAL */}
                {physical && (
                  <span className="absolute right-2 top-2 rounded-full bg-green-500 px-2 py-0.5 text- font-bold text-white">Stock: {book.stock ?? 0}</span>
                )}
                {pdf && <span className="absolute bottom-2 left-2 rounded bg-red-600 px-1.5 py-0.5 text- font-black text-white">PDF</span>}
                {physical && <span className="absolute bottom-2 left-2 rounded bg-green-600 px-1.5 py-0.5 text- font-black text-white">Physical</span>}
              </div>
              <div className="p-2.5">
                <h3 onClick={() => router.push(`/books/${book.slug || book.id}`)} className="cursor-pointer truncate text-sm font-bold">{book.title}</h3>
                <p className="truncate text-xs text-slate-500">by {book.author || "Mr Exam Mentor"}</p>
                <p className="mt-1 text-sm font-black">৳{price} <span className={`ml-1 rounded-full px-1.5 py-0.5 text- font-bold ${pdf ? "bg-red-50 text-red-600" : "bg-green-50 text-green-700"}`}>{pdf ? "PDF" : "Physical"}</span></p>
                {pages > 0 && <p className="mt-0.5 text-xs text-slate-400">{pages} Pages</p>}
                <button onClick={(e) => handleAddToCart(book, e)} className={`mt-2 w-full rounded-full py-1.5 text-xs font-bold text-white ${addedId === book.id ? "bg-green-600" : "bg-teal-800"}`}>
                  {addedId === book.id ? "✓ Added" : "🛒 Add to Cart"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed bg-white p-10 text-center">
          <div className="text-4xl">📚</div>
          <p className="mt-2 font-bold">No books found</p>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[9999] -translate-x-1/2">
          <div className="flex items-center gap-3 rounded-full bg-slate-900 px-5 py-3 text-white shadow-2xl">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-500">✓</span>
            <span className="text-sm font-semibold">{toast}</span>
            <button onClick={() => router.push("/cart")} className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-slate-900">View Cart</button>
          </div>
        </div>
      )}
    </div>
  );
}