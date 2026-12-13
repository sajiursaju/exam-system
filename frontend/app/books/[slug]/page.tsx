"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { addToCart } from "@/app/books/page";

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
    return "https://drive.google.com/uc?export=view&id=" + id;
  }
  if (url.includes("id=")) {
    const id = url.split("id=")[1].split("&")[0];
    return "https://drive.google.com/uc?export=view&id=" + id;
  }
  return url;
}

function getDrivePreview(fileId: string) {
  return "https://drive.google.com/file/d/" + fileId + "/preview";
}

export default function BookDetailPage() {
  const { slug } = useParams();
  const [book, setBook] = useState<Book | null>(null);
  const [type, setType] = useState<"PDF" | "PHYSICAL">("PDF");
  const [mainImg, setMainImg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API + "/api/books", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const list: Book[] = Array.isArray(d) ? d : d.books || [];
        const found = list.find((b) => b.slug === slug);
        setBook(found || null);
        if (found) {
          setMainImg(fixCover(found.coverImage));
          if (!found.pdfPrice && found.physicalPrice) setType("PHYSICAL");
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <main style={{ maxWidth: 1000, margin: "0 auto", padding: 32 }}>Loading...</main>;
  if (!book) return <main style={{ maxWidth: 1000, margin: "0 auto", padding: 32 }}><h1>Book not found</h1><Link href="/books">Back to Books</Link></main>;

  const isFree = book.system === "FREE" || book.pdfPrice === 0;
  const base = type === "PDF" ? book.pdfPrice : book.physicalPrice;
  const final = book.offerActive && (book.discountPercent || 0) > 0 && base ? Math.round(base * (100 - (book.discountPercent || 0)) / 100) : base || 0;

  // Gallery: cover + 2-3 small images - same cover in different sizes for now, you can add gallery images later
  const gallery = [fixCover(book.coverImage), fixCover(book.coverImage), fixCover(book.coverImage)].filter((x) => x !== "");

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

          {/* 2-3 small images below main - click to make big */}
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            {gallery.map((g, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={g} alt={book.title + " " + (i + 1)} onClick={() => setMainImg(g)} style={{ width: 90, height: 120, objectFit: "cover", borderRadius: 8, cursor: "pointer", border: mainImg === g ? "2px solid #0e5a5f" : "1px solid #ddd" }} />
            ))}
          </div>
          <p style={{ fontSize: 12, color: "#666" }}>Click small image to make it big</p>
        </div>

        <div>
          <h1 style={{ fontSize: 32, margin: 0 }}>{book.title}</h1>
          <p style={{ color: "var(--muted)", margin: "8px 0" }}>by {book.author} • {book.stock ?? 0} in stock</p>
          <span style={{ fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: isFree ? "#dcfce7" : "#ffedd5", color: isFree ? "#166534" : "#9a3412" }}>{isFree ? "FREE - Drive" : "PAID - Server"}</span>
          <p style={{ lineHeight: 1.7 }}>{book.description || "No description yet."}</p>

          {/* FREE: Drive Preview + View button - NO Add to Cart, NO price */}
          {isFree ? (
            <div style={{ border: "1px solid #16a34a", borderRadius: 12, padding: 16, background: "#f0fdf4", marginTop: 16 }}>
              <b style={{ color: "#166534" }}>FREE - Demo / Free Course - View from Drive</b>
              {book.driveFileId ? (
                <>
                  <iframe src={getDrivePreview(book.driveFileId)} style={{ width: "100%", height: 400, border: 0, marginTop: 12, borderRadius: 8 }} title={book.title} />
                  <a href={"https://drive.google.com/file/d/" + book.driveFileId + "/view"} target="_blank" rel="noreferrer" style={{ display: "block", textAlign: "center", background: "#16a34a", color: "#fff", padding: "12px", borderRadius: 999, textDecoration: "none", fontWeight: 700, marginTop: 12 }}>View Full PDF / Video in Drive →</a>
                  <p style={{ fontSize: 12, color: "#666" }}>Opens Drive direct file. No cart, no payment, no PAID needed.</p>
                </>
              ) : (
                <p>No Drive file linked. Admin must add Drive link.</p>
              )}
            </div>
          ) : (
            <>
              <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                {book.pdfPrice ? (<button onClick={() => setType("PDF")} style={{ padding: "10px 16px", borderRadius: 999, border: "1px solid #ddd", background: type === "PDF" ? "#0e5a5f" : "#fff", color: type === "PDF" ? "#fff" : "#000", fontWeight: 700 }}>PDF - ৳{book.pdfPrice}</button>) : null}
                {book.physicalPrice ? (<button onClick={() => setType("PHYSICAL")} style={{ padding: "10px 16px", borderRadius: 999, border: "1px solid #ddd", background: type === "PHYSICAL" ? "#0e5a5f" : "#fff", color: type === "PHYSICAL" ? "#fff" : "#000", fontWeight: 700 }}>Physical - ৳{book.physicalPrice}</button>) : null}
              </div>
              <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 18, marginTop: 16 }}>
                <p style={{ margin: 0, fontSize: 13, color: "#666" }}>Selected: {type === "PDF" ? "PDF Book" : "Physical Book"}</p>
                <p style={{ margin: "8px 0 0" }}><span style={{ fontSize: 28, fontWeight: 800 }}>৳{final}</span></p>
                <p style={{ fontSize: 13, color: "#666" }}>{type === "PDF" ? "Instant PDF after admin marks PAID. No shipping." : "Cash on Delivery / bKash / Nagad. Shipping to your address."}</p>
                <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                  <button onClick={() => addToCart(book, type)} style={{ flex: 1, background: "#f97316", color: "#fff", border: 0, borderRadius: 999, padding: "12px", fontWeight: 700 }}>Add to Cart</button>
                  <Link href="/cart" style={{ flex: 1, textAlign: "center", background: "#fff", border: "1px solid #ddd", borderRadius: 999, padding: "12px", textDecoration: "none", color: "#000" }}>View Cart →</Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}