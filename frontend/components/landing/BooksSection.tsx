"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useLang } from "@/lib/language-context";

type Book = {
  id: number;
  title: string;
  slug?: string;
  author?: string;
  price?: number;
  pdfPrice?: number;
  physicalPrice?: number;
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
  isPublished?: boolean;
};

export default function BooksSection() {
  const router = useRouter();
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [addedId, setAddedId] = useState<number | null>(null);
  const [toast, setToast] = useState("");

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
    const raw = book.coverImage || book.cover || book.coverUrl || book.image || book.imageUrl || book.thumbnail || "";
    if (raw) {
      if (raw.includes("drive.google.com")) {
        const m = raw.match(/\/d\/([^/]+)/) || raw.match(/id=([^&]+)/);
        if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1000`;
      }
      if (raw.startsWith("/uploads") || raw.startsWith("uploads")) {
        const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$/, "").replace(/\/$/, "");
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

  function hasPDF(book: Book): boolean {
    if (book.system === "FREE") return true;
    return book.pdfPrice !== undefined && book.pdfPrice !== null;
  }
  function hasPhysical(book: Book): boolean {
    return book.physicalPrice != null && Number(book.physicalPrice) > 0;
  }

  function getPrice(book: Book): number {
    if (book.pdfPrice !== undefined && book.pdfPrice !== null) return Number(book.pdfPrice) || 0;
    if (book.physicalPrice !== undefined && book.physicalPrice !== null) return Number(book.physicalPrice) || 0;
    return Number(book.price) || 0;
  }

  function getPages(book: Book): number {
    return Number(book.pages ?? book.pageCount ?? 0) || 0;
  }

  function handleAddToCart(book: Book, e: React.MouseEvent) {
    e.stopPropagation();
    const price = getPrice(book);
    const cover = getCover(book);
    const type = hasPDF(book) ? "PDF" : "PHYSICAL";
    const cart = JSON.parse(localStorage.getItem("book-cart") || localStorage.getItem("cart") || "[]");
    const existing = cart.find((it: any) => String(it.id) === String(book.id) && it.type === type);
    if (existing) {
      if (existing.type !== "PDF") existing.qty += 1;
      setToast(L(`${book.title} ইতিমধ্যে কার্টে আছে`, `${book.title} already in cart`));
    } else {
      cart.push({
        id: book.id,
        slug: book.slug || book.id,
        title: book.title,
        author: book.author,
        price,
        type,
        category: book.category,
        cover,
        image: cover,
        coverUrl: cover,
        pages: getPages(book),
        qty: 1,
      });
      setToast(L(`${book.title} কার্টে যোগ হয়েছে!`, `${book.title} added to cart!`));
    }
    localStorage.setItem("book-cart", JSON.stringify(cart));
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
    setAddedId(book.id);
    setTimeout(() => setAddedId(null), 1200);
    setTimeout(() => setToast(""), 3000);
  }

  const filtered = books.filter((b) => {
    if (typeFilter === "PDF" && !hasPDF(b)) return false;
    if (typeFilter === "Physical Book" && !hasPhysical(b)) return false;
    if (search && !b.title.toLowerCase().includes(search.toLowerCase()) && !(b.author || "").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const typeLabel = (t: string) =>
    t === "All Types" ? L("সব ধরন", "All Types") :
    t === "Physical Book" ? L("হার্ডকপি বই", "Physical Book") : "PDF";

  return (
    <section className="w-full bg-[#F3F5F7] py-10">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-xs font-bold tracking-widest text-[#0E5A5F]">📚 {L("বইয়ের দোকান", "BOOK STORE")}</p>
        <p className="mt-1 text-sm text-slate-500">{L("আপনার পরীক্ষার প্রস্তুতির জন্য সেরা বই", "Best books for your exam preparation")}</p>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={L("🔍 বই, লেখক, ক্যাটাগরি খুঁজুন... যেমন বিসিএস", "🔍 Search book, author, category... e.g. bdpia, BCS")}
          className="mt-5 w-full rounded-full border border-slate-200 bg-white px-5 py-3 text-sm text-slate-900 outline-none focus:border-teal-600"
        />

        <div className="mt-4 flex items-center gap-2">
          {["All Types", "PDF", "Physical Book"].map((t) => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${typeFilter === t ? "bg-slate-900 text-white" : "bg-white text-slate-600 border border-slate-200"}`}>
              {typeLabel(t)}
            </button>
          ))}
          <span className="text-xs text-slate-400">{L(`${filtered.length}টি বই পাওয়া গেছে`, `${filtered.length} books found`)}</span>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {filtered.map((book) => {
            const price = getPrice(book);
            const cover = getCover(book);
            const pages = getPages(book);
            const pdf = hasPDF(book);
            const physical = hasPhysical(book);
            return (
              <div key={book.id} className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div onClick={() => router.push(`/books/${book.slug || book.id}`)} className="relative cursor-pointer overflow-hidden bg-slate-100">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover} alt={book.title} className="h-40 w-full object-cover transition group-hover:scale-105" />
                  ) : (
                    <div className="flex h-40 w-full items-center justify-center bg-teal-100 text-3xl font-black text-teal-800">
                      {book.title.slice(0, 1)}
                    </div>
                  )}
                  <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text- font-bold uppercase text-white">{book.category}</span>
                  {physical && (
                    <span className="absolute right-2 top-2 rounded-full bg-green-500 px-2 py-0.5 text- font-bold text-white">{L("স্টক", "Stock")}: {book.stock ?? 0}</span>
                  )}
                  {pdf && <span className="absolute bottom-2 left-2 rounded bg-red-600 px-1.5 py-0.5 text- font-black text-white">PDF</span>}
                  {!pdf && physical && <span className="absolute bottom-2 left-2 rounded bg-green-600 px-1.5 py-0.5 text- font-black text-white">{L("হার্ডকপি", "Physical")}</span>}
                </div>
                <div className="p-2.5">
                  <h3 onClick={() => router.push(`/books/${book.slug || book.id}`)} className="cursor-pointer truncate text-sm font-bold text-slate-900">{book.title}</h3>
                  <p className="truncate text-xs text-slate-500">{L("লেখক", "by")} {book.author || "Mr Exam Mentor"}</p>
                  <p className="mt-1 text-sm font-black text-slate-900">{price === 0 ? L("ফ্রি", "FREE") : `৳${price}`} <span className={`ml-1 rounded-full px-1.5 py-0.5 text- font-bold ${pdf ? "bg-red-50 text-red-600" : "bg-green-50 text-green-700"}`}>{pdf ? "PDF" : L("হার্ডকপি", "Physical")}</span></p>
                  {pages > 0 && <p className="mt-0.5 text-xs text-slate-400">{pages} {L("পৃষ্ঠা", "Pages")}</p>}
                  <button onClick={(e) => handleAddToCart(book, e)} className={`mt-2 w-full rounded-full py-1.5 text-xs font-bold text-white ${addedId === book.id ? "bg-green-600" : "bg-[#0E5A5F]"}`}>
                    {addedId === book.id ? L("✓ যোগ হয়েছে", "✓ Added") : L("🛒 কার্টে যোগ করুন", "🛒 Add to Cart")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed bg-white p-10 text-center">
            <p className="font-bold text-slate-900">{L("কোনো বই পাওয়া যায়নি", "No books found")}</p>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-6 left-1/2 z-[9999] -translate-x-1/2">
            <div className="flex items-center gap-3 rounded-full bg-slate-900 px-5 py-3 text-white shadow-2xl">
              <span className="text-sm font-semibold">{toast}</span>
              <button onClick={() => router.push("/cart")} className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-slate-900">{L("কার্ট দেখুন", "View Cart")}</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}