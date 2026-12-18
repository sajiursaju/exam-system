"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api$/, "").replace(/\/$/, "");

type Book = {
  id: number; title: string; slug: string; author: string; description?: string;
  coverImage?: string | null; pdfPrice?: number | null; physicalPrice?: number | null;
  stock?: number; discountPercent?: number; offerActive?: boolean;
  system?: string; driveLink?: string; driveFileId?: string;
};

function fixCover(url: string | null | undefined) {
  if (!url) return "";
  if (url.includes("/file/d/")) {
    const id = url.split("/file/d/")[1].split("/")[0];
    return "https://drive.google.com/thumbnail?id=" + id + "&sz=w1000";
  }
  if (url.includes("id=")) {
    const id = url.split("id=")[1].split("&")[0];
    return "https://drive.google.com/thumbnail?id=" + id + "&sz=w1000";
  }
  if (url.startsWith("/uploads") || url.startsWith("uploads")) {
    return API + (url.startsWith("/") ? url : "/" + url);
  }
  return url;
}

function getDriveId(link?: string | null, fileId?: string | null) {
  if (fileId) return fileId;
  if (!link) return "";
  if (link.includes("/file/d/")) return link.split("/file/d/")[1].split("/")[0];
  if (link.includes("id=")) return link.split("id=")[1].split("&")[0];
  return "";
}

function isLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  if (localStorage.getItem("token") || localStorage.getItem("accessToken") || localStorage.getItem("adminToken")) return true;
  return document.cookie.includes("token=");
}

export default function BookDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [type, setType] = useState<"PDF" | "PHYSICAL">("PDF");
  const [mainImg, setMainImg] = useState("");
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch(API + "/api/books/" + slug, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const found: Book | null = d && (d.book || d.id) ? (d.book || d) : null;
        setBook(found);
        if (found) {
          setMainImg(fixCover(found.coverImage));
          const hasPdf = found.pdfPrice !== null && found.pdfPrice !== undefined;
          const hasPhysical = found.physicalPrice !== null && found.physicalPrice !== undefined && Number(found.physicalPrice) > 0;
          if (!hasPdf && hasPhysical) setType("PHYSICAL");
          else setType("PDF");
        }
      })
      .catch(() => setBook(null))
      .finally(() => setLoading(false));
  }, [slug]);

  function finalPrice(base: number | null | undefined) {
    if (!book || !base) return Number(base) || 0;
    if (book.offerActive && (book.discountPercent || 0) > 0) {
      return Math.round(Number(base) * (100 - (book.discountPercent || 0)) / 100);
    }
    return Number(base) || 0;
  }

  function addToCart(wantType: "PDF" | "PHYSICAL") {
    if (!book) return;
    if (!isLoggedIn()) {
      setToast("Kinte hole age Student hisebe Signup / Login korte hobe!");
      try { localStorage.setItem("redirectAfterLogin", "/books/" + (book.slug || book.id)); } catch {}
      setTimeout(() => router.push("/register"), 900);
      return;
    }
    const price = finalPrice(wantType === "PDF" ? book.pdfPrice : book.physicalPrice);
    const isFreePdf = wantType === "PDF" && (String(book.system || "").toUpperCase() === "FREE" || Number(book.pdfPrice) === 0);
    let cart: any[] = [];
    try { cart = JSON.parse(localStorage.getItem("cart") || "[]"); } catch { cart = []; }
    let existing: any = null;
    for (let i = 0; i < cart.length; i++) {
      if (String(cart[i].id) === String(book.id) && cart[i].type === wantType) existing = cart[i];
    }
    if (existing) {
      if (existing.type !== "PDF") existing.qty += 1;
    } else {
      cart.push({
        id: book.id, slug: book.slug || book.id, title: book.title,
        author: book.author || "Mr Exam Mentor", price: price, type: wantType,
        category: "", cover: fixCover(book.coverImage), image: fixCover(book.coverImage),
        coverUrl: fixCover(book.coverImage), qty: 1,
        system: isFreePdf ? "FREE" : "PAID",
      });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
    setAdded(wantType);
    setTimeout(() => setAdded(""), 1500);
  }

  if (loading) return <main className="mx-auto max-w- px-4 py-8">Loading...</main>;
  if (!book) return (
    <main className="mx-auto max-w- px-4 py-8">
      <h1 className="text-2xl font-black">Book not found</h1>
      <Link href="/books" className="mt-3 inline-block font-bold" style={{ color: "var(--accent)" }}>← Back to Books</Link>
    </main>
  );

  const hasPdf = book.pdfPrice !== null && book.pdfPrice !== undefined;
  const hasPhysical = book.physicalPrice !== null && book.physicalPrice !== undefined && Number(book.physicalPrice) > 0;
  const isFreePdf = String(book.system || "").toUpperCase() === "FREE" || Number(book.pdfPrice) === 0;
  const base = type === "PDF" ? book.pdfPrice : book.physicalPrice;
  const final = finalPrice(base);
  const hasDiscount = !!(book.offerActive && (book.discountPercent || 0) > 0 && base && final < Number(base));
  const driveId = getDriveId(book.driveLink, book.driveFileId);
  const outOfStock = hasPhysical && (book.stock ?? 0) <= 0;
  const gallery = [fixCover(book.coverImage)].filter((x) => x !== "");

  const priceBlock = (label: string, note: string, btnText: string, btnColor: string, wantType: "PDF" | "PHYSICAL", border: string, bg: string, disabled = false) => (
    <div className="mt-4 rounded-xl p-4 sm:p-" style={{ border, background: bg }}>
      <p className="m-0 text- text-[#666]">Selected: {label}</p>
      <p className="mb-0 mt-2 flex flex-wrap items-baseline gap-2">
        <span className="text- font-extrabold">{wantType === "PDF" && isFreePdf ? "FREE" : "৳" + final}</span>
        {hasDiscount && !(wantType === "PDF" && isFreePdf) && (
          <span className="text-base font-semibold text-slate-400 line-through">৳{Number(base)}</span>
        )}
      </p>
      <p className="text- leading-relaxed text-[#666]">{note}</p>
      <div className="mt-3 flex flex-col gap-2.5 min-:flex-row">
        <button onClick={() => addToCart(wantType)} disabled={disabled}
          className="flex-1 rounded-full p-3 font-bold text-white"
          style={{ background: disabled ? "#94a3b8" : btnColor, border: 0, cursor: disabled ? "not-allowed" : "pointer" }}>
          {disabled ? "Out of Stock" : added === wantType ? "Added ✓" : btnText}
        </button>
        <button onClick={() => router.push("/cart")}
          className="flex-1 rounded-full border border-[#ddd] bg-white p-3 text-center text-black">
          View Cart →
        </button>
      </div>
    </div>
  );

  return (
    <main className="mx-auto max-w- overflow-x-hidden px-4 py-6 sm:px-5 sm:py-8">
      <Link href="/books" className="font-bold" style={{ color: "var(--accent)" }}>← All Books</Link>

      {toast && (
        <div className="mt-4 break-words rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">{toast}</div>
      )}

      <div className="mt-4 grid gap-6 md:grid-cols-[1fr_1.2fr]">
        <div className="min-w-0">
          <div className="relative overflow-hidden rounded-xl bg-[#e6f4f4] p-3 text-center">
            {mainImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mainImg} alt={book.title} className="h- w-full rounded-lg object-cover min-:h- sm:h-" />
            ) : (
              <p className="py-16 text- leading-none">📖</p>
            )}
            {book.offerActive && (book.discountPercent || 0) > 0 && (
              <span className="absolute left-5 top-5 rounded-full bg-[#f97316] px-2.5 py-1 text-xs font-bold text-white">{book.discountPercent}% OFF</span>
            )}
            <p className="mb-0 mt-3 break-words" style={{ color: "var(--muted)" }}>by {book.author}</p>
          </div>
          {gallery.length > 1 && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {gallery.map((g, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={g} alt={book.title + " " + (i + 1)} onClick={() => setMainImg(g)}
                  className="h- w- cursor-pointer rounded-lg object-cover sm:h- sm:w-"
                  style={{ border: mainImg === g ? "2px solid #0e5a5f" : "1px solid #ddd" }} />
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <h1 className="m-0 break-words text-2xl font-black leading-tight sm:text-">{book.title}</h1>
          <p className="my-2 break-words" style={{ color: "var(--muted)" }}>
            by {book.author}{hasPhysical ? ` • ${book.stock ?? 0} in stock` : ""}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {hasPdf && <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: isFreePdf ? "#dcfce7" : "#ffedd5", color: isFreePdf ? "#166534" : "#9a3412" }}>{isFreePdf ? "FREE PDF - Drive" : "PAID PDF - Server"}</span>}
            {hasPhysical && <span className="rounded-full bg-[#dcfce7] px-2.5 py-1 text-xs font-bold text-[#166534]">PHYSICAL - Delivery</span>}
          </div>
          <p className="break-words leading-[1.7]">{book.description || "No description yet."}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {hasPdf && (
              <button onClick={() => setType("PDF")}
                className="flex-1 rounded-full border border-[#ddd] px-4 py-2.5 font-bold min-:flex-none"
                style={{ background: type === "PDF" ? "#0e5a5f" : "#fff", color: type === "PDF" ? "#fff" : "#000" }}>
                {isFreePdf ? "PDF - FREE" : "PDF - ৳" + finalPrice(book.pdfPrice)}
              </button>
            )}
            {hasPhysical && (
              <button onClick={() => setType("PHYSICAL")}
                className="flex-1 rounded-full border border-[#ddd] px-4 py-2.5 font-bold min-:flex-none"
                style={{ background: type === "PHYSICAL" ? "#0e5a5f" : "#fff", color: type === "PHYSICAL" ? "#fff" : "#000" }}>
                Physical - ৳{finalPrice(book.physicalPrice)}
              </button>
            )}
          </div>

          {type === "PDF" && hasPdf && (
            <>
              {priceBlock(
                "PDF Book",
                isFreePdf
                  ? "Free Drive book. Add to cart → Get Free → My Library te View + Download pabe."
                  : "Paid PDF on Server. After admin marks PAID, My Library te View Only pabe. Download allowed na.",
                isFreePdf ? "Get FREE PDF" : "Add PDF to Cart",
                isFreePdf ? "#16a34a" : "#f97316",
                "PDF",
                isFreePdf ? "1px solid #16a34a" : "1px solid #f97316",
                isFreePdf ? "#f0fdf4" : "#fff7ed"
              )}
              {isFreePdf && driveId && (
                <p className="mt-2.5 text-xs text-[#666]">Drive file linked. Full View + Download My Library theke pabe, ekhane preview dekhano hobe na.</p>
              )}
            </>
          )}

          {type === "PHYSICAL" && hasPhysical &&
            priceBlock(
              "Physical Book",
              "Advance: bKash / Nagad / Rocket + TrxID. OR Cash on Delivery - Name + Phone + Address lagbe. Shipping to your address.",
              "Add Physical to Cart",
              "#16a34a",
              "PHYSICAL",
              "1px solid #eee",
              "#fff",
              outOfStock
            )}
        </div>
      </div>
    </main>
  );
}