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
  return url;
}

function getDriveId(link?: string | null, fileId?: string | null) {
  if (fileId) return fileId;
  if (!link) return "";
  if (link.includes("/file/d/")) return link.split("/file/d/")[1].split("/")[0];
  if (link.includes("id=")) return link.split("id=")[1].split("&")[0];
  return "";
}

export default function BookDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [type, setType] = useState<"PDF" | "PHYSICAL">("PDF");
  const [mainImg, setMainImg] = useState("");
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState("");

  useEffect(() => {
    fetch(API + "/api/books/" + slug, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const found: Book | null = d.book || d || null;
        setBook(found);
        if (found) {
          setMainImg(fixCover(found.coverImage));
          // FIX: default type = PDF if PDF exists (even if FREE price 0), else PHYSICAL
          const hasPdf = found.pdfPrice !== null && found.pdfPrice !== undefined;
          const hasPhysical = found.physicalPrice !== null && found.physicalPrice !== undefined && Number(found.physicalPrice) > 0;
          if (!hasPdf && hasPhysical) setType("PHYSICAL");
          else setType("PDF");
        }
      })
      .catch(() => setBook(null))
      .finally(() => setLoading(false));
  }, [slug]);

  function addToCart(wantType: "PDF" | "PHYSICAL") {
    if (!book) return;
    const price = wantType === "PDF" ? Number(book.pdfPrice) || 0 : Number(book.physicalPrice) || 0;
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
        id: book.id,
        slug: book.slug || book.id,
        title: book.title,
        author: book.author || "Mr Exam Mentor",
        price: price,
        type: wantType,
        category: "",
        cover: fixCover(book.coverImage),
        image: fixCover(book.coverImage),
        coverUrl: fixCover(book.coverImage),
        qty: 1,
        system: isFreePdf ? "FREE" : "PAID",
      });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
    setAdded(wantType);
    setTimeout(() => setAdded(""), 1500);
  }

  if (loading) return <main style={{ maxWidth: 1000, margin: "0 auto", padding: 32 }}>Loading...</main>;
  if (!book) return <main style={{ maxWidth: 1000, margin: "0 auto", padding: 32 }}><h1>Book not found</h1><Link href="/books">Back to Books</Link></main>;

  // FIX: FREE is PDF-only, NOT whole book. Physical is always PAID.
  const hasPdf = book.pdfPrice !== null && book.pdfPrice !== undefined;
  const hasPhysical = book.physicalPrice !== null && book.physicalPrice !== undefined && Number(book.physicalPrice) > 0;
  const isFreePdf = String(book.system || "").toUpperCase() === "FREE" || Number(book.pdfPrice) === 0;
  const base = type === "PDF" ? book.pdfPrice : book.physicalPrice;
  const final = book.offerActive && (book.discountPercent || 0) > 0 && base ? Math.round(Number(base) * (100 - (book.discountPercent || 0)) / 100) : Number(base) || 0;
  const driveId = getDriveId(book.driveLink, book.driveFileId);

  const gallery = [fixCover(book.coverImage)].filter((x) => x !== "");

  return (
    <main style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 20px" }}>
      <Link href="/books" style={{ color: "var(--accent)", fontWeight: 700 }}>← All Books</Link>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 24, marginTop: 16 }}>
        <div>
          <div style={{ borderRadius: 12, overflow: "hidden", background: "#e6f4f4", padding: 12, textAlign: "center" }}>
            {mainImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mainImg} alt={book.title} style={{ width: "100%", height: 420, objectFit: "cover", borderRadius: 8 }} />
            ) : (
              <p style={{ fontSize: 100 }}>📖</p>
            )}
            {book.offerActive && (book.discountPercent || 0) > 0 && <span style={{ background: "#f97316", color: "#fff", padding: "4px 10px", borderRadius: 999 }}>{book.discountPercent}% OFF</span>}
            <p style={{ color: "var(--muted)", marginTop: 12 }}>by {book.author}</p>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            {gallery.map((g, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={g} alt={book.title + " " + (i + 1)} onClick={() => setMainImg(g)} style={{ width: 90, height: 120, objectFit: "cover", borderRadius: 8, cursor: "pointer", border: mainImg === g ? "2px solid #0e5a5f" : "1px solid #ddd" }} />
            ))}
          </div>
        </div>

        <div>
          <h1 style={{ fontSize: 32, margin: 0 }}>{book.title}</h1>
          <p style={{ color: "var(--muted)", margin: "8px 0" }}>by {book.author} • {book.stock ?? 0} in stock</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {hasPdf && <span style={{ fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: isFreePdf ? "#dcfce7" : "#ffedd5", color: isFreePdf ? "#166534" : "#9a3412" }}>{isFreePdf ? "FREE PDF - Drive" : "PAID PDF - Server"}</span>}
            {hasPhysical && <span style={{ fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: "#dcfce7", color: "#166534" }}>PHYSICAL - Delivery</span>}
          </div>
          <p style={{ lineHeight: 1.7 }}>{book.description || "No description yet."}</p>

          {/* Type selector - shows BOTH if book has both */}
          <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
            {hasPdf && <button onClick={() => setType("PDF")} style={{ padding: "10px 16px", borderRadius: 999, border: "1px solid #ddd", background: type === "PDF" ? "#0e5a5f" : "#fff", color: type === "PDF" ? "#fff" : "#000", fontWeight: 700 }}>{isFreePdf ? "PDF - FREE" : "PDF - ৳" + book.pdfPrice}</button>}
            {hasPhysical && <button onClick={() => setType("PHYSICAL")} style={{ padding: "10px 16px", borderRadius: 999, border: "1px solid #ddd", background: type === "PHYSICAL" ? "#0e5a5f" : "#fff", color: type === "PHYSICAL" ? "#fff" : "#000", fontWeight: 700 }}>Physical - ৳{book.physicalPrice}</button>}
          </div>

          {/* FIX: PDF section - FREE vs PAID split */}
          {type === "PDF" && hasPdf && (
            <div style={{ border: isFreePdf ? "1px solid #16a34a" : "1px solid #f97316", borderRadius: 12, padding: 18, background: isFreePdf ? "#f0fdf4" : "#fff7ed", marginTop: 16 }}>
              <p style={{ margin: 0, fontSize: 13, color: "#666" }}>Selected: PDF Book</p>
              <p style={{ margin: "8px 0 0" }}><span style={{ fontSize: 28, fontWeight: 800 }}>{isFreePdf ? "FREE" : "৳" + final}</span></p>
              <p style={{ fontSize: 13, color: "#666" }}>
                {isFreePdf ? "Free Drive book. Add to cart → Get Free → My Library te View + Download pabe." : "Paid PDF on Server. After admin marks PAID, My Library te View Only pabe. Download allowed na."}
              </p>
              <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                <button onClick={() => addToCart("PDF")} style={{ flex: 1, background: isFreePdf ? "#16a34a" : "#f97316", color: "#fff", border: 0, borderRadius: 999, padding: "12px", fontWeight: 700, cursor: "pointer" }}>
                  {added === "PDF" ? "Added ✓" : isFreePdf ? "Get FREE PDF" : "Add PDF to Cart"}
                </button>
                <button onClick={() => router.push("/cart")} style={{ flex: 1, textAlign: "center", background: "#fff", border: "1px solid #ddd", borderRadius: 999, padding: "12px", color: "#000", cursor: "pointer" }}>View Cart →</button>
              </div>
              {isFreePdf && driveId && <p style={{ fontSize: 12, color: "#666", marginTop: 10 }}>Drive file linked. Full View + Download My Library theke pabe, ekhane preview dekhano hobe na.</p>}
            </div>
          )}

          {/* FIX: Physical section - always PAID, Advance or COD */}
          {type === "PHYSICAL" && hasPhysical && (
            <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 18, marginTop: 16 }}>
              <p style={{ margin: 0, fontSize: 13, color: "#666" }}>Selected: Physical Book</p>
              <p style={{ margin: "8px 0 0" }}><span style={{ fontSize: 28, fontWeight: 800 }}>৳{final}</span></p>
              <p style={{ fontSize: 13, color: "#666" }}>Advance: bKash / Nagad / Rocket + TrxID. OR Cash on Delivery - Name + Phone + Address lagbe. Shipping to your address.</p>
              <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                <button onClick={() => addToCart("PHYSICAL")} style={{ flex: 1, background: "#16a34a", color: "#fff", border: 0, borderRadius: 999, padding: "12px", fontWeight: 700, cursor: "pointer" }}>
                  {added === "PHYSICAL" ? "Added ✓" : "Add Physical to Cart"}
                </button>
                <button onClick={() => router.push("/cart")} style={{ flex: 1, textAlign: "center", background: "#fff", border: "1px solid #ddd", borderRadius: 999, padding: "12px", color: "#000", cursor: "pointer" }}>View Cart →</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}