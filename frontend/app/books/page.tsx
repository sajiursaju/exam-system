"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

type Book = {
  id: number; title: string; slug?: string; author?: string;
  price?: number; pdfPrice?: number; physicalPrice?: number;
  type?: string; format?: string; category: string;
  cover?: string; coverUrl?: string; coverImage?: string;
  image?: string; imageUrl?: string; thumbnail?: string;
  driveLink?: string; driveFileId?: string;
  pages?: number; pageCount?: number; stock?: number; system?: string;
};

export default function BooksPage() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [toast, setToast] = useState("");
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data: any = await api("/books");
        let list: any[] = [];
        if (data && data.books) list = data.books;
        else if (data && data.data) list = data.data;
        else if (Array.isArray(data)) list = data;
        setBooks(list);
      } catch {
        setBooks([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function getCover(book: Book): string {
    let raw = "";
    if (book.coverImage) raw = book.coverImage;
    else if (book.cover) raw = book.cover;
    else if (book.coverUrl) raw = book.coverUrl;
    else if (book.image) raw = book.image;
    else if (book.imageUrl) raw = book.imageUrl;
    else if (book.thumbnail) raw = book.thumbnail;
    if (raw) {
      if (raw.includes("drive.google.com")) {
        const m = raw.match(/\/d\/([^/]+)/) || raw.match(/id=([^&]+)/);
        if (m) return "https://drive.google.com/thumbnail?id=" + m[1] + "&sz=w1000";
      }
      if (raw.startsWith("/uploads") || raw.startsWith("uploads")) {
        const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
        if (raw.startsWith("/")) return base + raw;
        return base + "/" + raw;
      }
      return raw;
    }
    if (book.driveFileId) return "https://drive.google.com/thumbnail?id=" + book.driveFileId + "&sz=w1000";
    if (book.driveLink) {
      const m2 = book.driveLink.match(/\/d\/([^/]+)/) || book.driveLink.match(/id=([^&]+)/);
      if (m2) return "https://drive.google.com/thumbnail?id=" + m2[1] + "&sz=w1000";
    }
    return "";
  }

  function hasPdf(book: Book): boolean {
    return book.pdfPrice !== null && book.pdfPrice !== undefined && book.pdfPrice !== ("" as any);
  }
  function hasPhysical(book: Book): boolean {
    return book.physicalPrice !== null && book.physicalPrice !== undefined && Number(book.physicalPrice) > 0;
  }
  function isFree(book: Book): boolean {
    return String(book.system || "").toUpperCase() === "FREE" || Number(book.pdfPrice) === 0;
  }
  function getPdfPrice(book: Book): number {
    if (!hasPdf(book)) return 0;
    return Number(book.pdfPrice) || 0;
  }
  function getPhysicalPrice(book: Book): number {
    if (!hasPhysical(book)) return 0;
    return Number(book.physicalPrice) || 0;
  }
  function getPrice(book: Book): number {
    if (hasPdf(book)) return getPdfPrice(book);
    if (hasPhysical(book)) return getPhysicalPrice(book);
    return Number(book.price) || 0;
  }
  function getPages(book: Book): number {
    if (book.pages) return Number(book.pages) || 0;
    if (book.pageCount) return Number(book.pageCount) || 0;
    return 0;
  }
  function getAuthor(book: Book): string {
    if (book.author) return book.author;
    return "Mr Exam Mentor";
  }

  function isLoggedIn(): boolean {
    if (typeof window === "undefined") return false;
    const t1 = localStorage.getItem("token") || "";
    const t2 = localStorage.getItem("accessToken") || "";
    const t3 = localStorage.getItem("adminToken") || "";
    if (t1 || t2 || t3) return true;
    if (document.cookie.includes("token=")) return true;
    return false;
  }

  function requireStudentLogin(): boolean {
    if (isLoggedIn()) return true;
    setToast("PDF kinte hole age Student hisebe Signup / Login korte hobe!");
    try { localStorage.setItem("redirectAfterLogin", "/books"); } catch {}
    setTimeout(() => { router.push("/register"); }, 800);
    return false;
  }

  function handleAddToCart(book: Book, e: React.MouseEvent, wantType: "PDF" | "PHYSICAL") {
    e.stopPropagation();
    if (!requireStudentLogin()) return;
    const price = wantType === "PDF" ? getPdfPrice(book) : getPhysicalPrice(book);
    const cover = getCover(book);
    let cart: any[] = [];
    try { cart = JSON.parse(localStorage.getItem("cart") || "[]"); } catch { cart = []; }
    let existing: any = null;
    for (let i = 0; i < cart.length; i++) {
      if (String(cart[i].id) === String(book.id) && cart[i].type === wantType) existing = cart[i];
    }
    if (existing) {
      if (existing.type !== "PDF") existing.qty += 1;
      setToast(book.title + " already in cart");
    } else {
      cart.push({
        id: book.id, slug: book.slug || book.id, title: book.title,
        author: getAuthor(book), price: price, type: wantType,
        category: book.category, cover: cover, image: cover, coverUrl: cover,
        pages: getPages(book), qty: 1,
        system: book.system || (isFree(book) && wantType === "PDF" ? "FREE" : "PAID"),
      });
      setToast(book.title + " (" + wantType + ") added to cart!");
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
    setAddedId(book.id + "-" + wantType);
    setTimeout(() => setAddedId(null), 1200);
    setTimeout(() => setToast(""), 3000);
  }

  function coverGradient(cat: string): string {
    const c = (cat || "").toLowerCase();
    if (c.includes("bcs")) return "from-slate-900 via-teal-800 to-teal-600";
    if (c.includes("nursing")) return "from-pink-900 via-rose-700 to-rose-500";
    if (c.includes("hsc")) return "from-indigo-900 via-blue-800 to-sky-600";
    if (c.includes("admission")) return "from-amber-900 via-orange-700 to-amber-500";
    if (c.includes("bank")) return "from-emerald-900 via-green-700 to-emerald-500";
    return "from-teal-900 via-teal-700 to-cyan-600";
  }

  const catSet: string[] = [];
  for (let i = 0; i < books.length; i++) {
    const c = books[i].category;
    if (c && catSet.indexOf(c) === -1) catSet.push(c);
  }
  const categories = ["All"].concat(catSet);

  const filtered: Book[] = [];
  for (let i = 0; i < books.length; i++) {
    const b = books[i];
    if (categoryFilter !== "All" && b.category !== categoryFilter) continue;
    if (typeFilter === "PDF" && !hasPdf(b)) continue;
    if (typeFilter === "Physical Book" && !hasPhysical(b)) continue;
    if (search) {
      const q = search.toLowerCase();
      const titleOk = b.title.toLowerCase().includes(q);
      const authorOk = getAuthor(b).toLowerCase().includes(q);
      const catOk = (b.category || "").toLowerCase().includes(q);
      if (!titleOk && !authorOk && !catOk) continue;
    }
    filtered.push(b);
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0B1220] text-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <h1 className="text-2xl font-black sm:text-3xl">Book Store</h1>
        <p className="mt-1 text-sm text-slate-400">All books - PDF and Physical - Buy korte Student Login lagbe</p>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search book / author..."
          className="mt-5 w-full min-w-0 rounded-full border border-white/10 bg-[#10263A] px-5 py-3 text-base text-white placeholder:text-slate-400 outline-none focus:border-[#2dd4bf]"
          style={{ boxSizing: "border-box" }}
        />

        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button key={c} onClick={() => setCategoryFilter(c)}
              className={"max-w-full break-words rounded-full px-4 py-2 text-xs font-semibold " +
                (categoryFilter === c ? "bg-[#2dd4bf] text-[#0B1220]" : "bg-[#10263A] text-slate-300 border border-white/10")}>
              {c}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {["All Types", "PDF", "Physical Book"].map((t) => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className={"rounded-full px-4 py-2 text-xs font-semibold " +
                (typeFilter === t ? "bg-white text-[#0B1220]" : "bg-[#10263A] text-slate-300 border border-white/10")}>
              {t}
            </button>
          ))}
          <span className="text-xs text-slate-400">{loading ? "Loading..." : filtered.length + " books found"}</span>
        </div>

        {loading ? (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="animate-pulse overflow-hidden rounded-xl border border-white/10 bg-[#10263A]">
                <div className="h-44 w-full bg-slate-800 sm:h-48" />
                <div className="space-y-2 p-2.5">
                  <div className="h-4 rounded bg-slate-800" />
                  <div className="h-3 w-2/3 rounded bg-slate-800" />
                  <div className="h-8 rounded-full bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((book) => {
              const cover = getCover(book);
              const pages = getPages(book);
              const pdf = hasPdf(book);
              const physical = hasPhysical(book);
              const free = isFree(book);
              const pdfPrice = getPdfPrice(book);
              const physicalPrice = getPhysicalPrice(book);
              const stock = book.stock || 0;
              const detailUrl = "/books/" + (book.slug || book.id);
              return (
                <div key={book.id} className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#10263A] shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
                  <div onClick={() => router.push(detailUrl)} className="relative cursor-pointer overflow-hidden bg-slate-800">
                    {cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={cover} alt={book.title} className="h-44 w-full object-cover transition group-hover:scale-105 sm:h-48" />
                    ) : (
                      <div className={"relative flex h-44 w-full flex-col justify-between bg-gradient-to-br p-3 text-white sm:h-48 " + coverGradient(book.category)}>
                        <div className="relative flex items-start justify-between gap-2">
                          <span className="max-w-[75%] truncate rounded-full bg-white/20 px-2 py-0.5 text- font-bold uppercase">{book.category}</span>
                          <span className="shrink-0 text-xs font-bold">{pdf ? "PDF" : "Book"}</span>
                        </div>
                        <div className="relative min-w-0">
                          <h3 className="line-clamp-2 break-words text-sm font-black leading-tight">{book.title}</h3>
                          <p className="mt-0.5 truncate text-xs text-white/80">by {getAuthor(book)}</p>
                          <div className="mt-2 h-0.5 w-7 rounded-full bg-amber-400" />
                          <p className="mt-1.5 text- font-bold uppercase tracking-wider text-amber-300">
                            {pages ? pages + " Pages - " : ""}{pdf ? "PDF Edition" : "Physical Book"}
                          </p>
                        </div>
                        <div className="relative flex items-center justify-between gap-2 text- text-white/80">
                          <span className="truncate font-bold">MR EXAM MENTOR</span>
                          <span className="shrink-0 rounded-full bg-white px-1.5 py-0.5 text- font-black text-slate-900">{free && pdf ? "FREE" : "৳" + getPrice(book)}</span>
                        </div>
                      </div>
                    )}
                    <span className="absolute left-2 top-2 max-w-[60%] truncate rounded-full bg-black/60 px-2 py-0.5 text- font-bold uppercase text-white">{book.category}</span>
                    {physical && (
                      <span className="absolute right-2 top-2 shrink-0 rounded-full bg-green-500 px-2 py-0.5 text- font-bold text-white">Stock: {stock}</span>
                    )}
                    {free && pdf && <span className="absolute bottom-2 left-2 rounded bg-green-600 px-1.5 py-0.5 text- font-black text-white">FREE</span>}
                    {!free && pdf && <span className="absolute bottom-2 left-2 rounded bg-red-600 px-1.5 py-0.5 text- font-black text-white">PDF</span>}
                    {physical && <span className="absolute bottom-2 right-2 rounded bg-green-600 px-1.5 py-0.5 text- font-black text-white">Physical</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-2.5">
                    <h3 onClick={() => router.push(detailUrl)} className="line-clamp-2 min-h-[2.5rem] cursor-pointer break-words text-sm font-bold leading-snug text-white">{book.title}</h3>
                    <p className="truncate text-xs text-slate-400">by {getAuthor(book)}</p>
                    <div className="mt-1 space-y-0.5">
                      {pdf && (
                        <p className="text-sm font-black text-white">
                          {free ? "FREE" : "৳" + pdfPrice}{" "}
                          <span className="ml-1 inline-block rounded-full bg-red-500/15 px-1.5 py-0.5 text- font-bold text-red-400">PDF {free ? "- Drive" : "- Server"}</span>
                        </p>
                      )}
                      {physical && (
                        <p className="text-sm font-black text-white">
                          ৳{physicalPrice}{" "}
                          <span className="ml-1 inline-block rounded-full bg-green-500/15 px-1.5 py-0.5 text- font-bold text-green-400">Physical</span>
                        </p>
                      )}
                    </div>
                    {pages > 0 && <p className="mt-0.5 text-xs text-slate-400">{pages} Pages</p>}
                    <div className="mt-auto space-y-1.5 pt-2">
                      {pdf && (
                        <button onClick={(e) => handleAddToCart(book, e, "PDF")}
                          className={"w-full break-words rounded-full px-2 py-2.5 text-xs font-bold " + (addedId === book.id + "-PDF" ? "bg-green-600 text-white" : "bg-[#2dd4bf] text-[#0B1220]")}>
                          {addedId === book.id + "-PDF" ? "Added ✓" : free ? "Add FREE PDF to Cart" : "Add PDF to Cart - ৳" + pdfPrice}
                        </button>
                      )}
                      {physical && (
                        <button onClick={(e) => handleAddToCart(book, e, "PHYSICAL")}
                          className={"w-full break-words rounded-full border px-2 py-2.5 text-xs font-bold " + (addedId === book.id + "-PHYSICAL" ? "bg-green-600 text-white border-green-600" : "bg-[#0B1220] text-green-400 border-green-500/40")}>
                          {addedId === book.id + "-PHYSICAL" ? "Added ✓" : "Add Physical - ৳" + physicalPrice}
                        </button>
                      )}
                    </div>
                    <p className="mt-1.5 text-center text- text-slate-500">Login chara kena jabe na</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-[#10263A] p-10 text-center">
            <p className="text-3xl font-black text-[#2dd4bf]">No Books</p>
            <p className="mt-2 font-bold text-white">No books found</p>
            <p className="mt-1 text-sm text-slate-400">Try another search or category.</p>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-6 left-1/2 z-[9999] w-full max-w-md -translate-x-1/2 px-4" style={{ boxSizing: "border-box" }}>
            <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[#0B1220] shadow-2xl sm:rounded-full">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-500 text-sm text-white">✓</span>
              <span className="min-w-0 flex-1 break-words text-sm font-semibold">{toast}</span>
              <button onClick={() => router.push("/cart")} className="shrink-0 rounded-full bg-[#0B1220] px-4 py-1.5 text-sm font-bold text-white">
                View Cart
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}