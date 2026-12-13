"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";

type Book = {
  id: number;
  title: string;
  author: string;
  category: string;
  description?: string;
  coverImage?: string;
  pdfPrice?: number;
  physicalPrice?: number;
  stock?: number;
  isPublished?: boolean;
  system?: string;
  driveLink?: string;
  driveFileId?: string;
  pdfFileName?: string;
  createdAt?: string;
};

const CATEGORIES = [
  "Class 9-10",
  "HSC 11-12",
  "English",
  "Admission",
  "Nursing",
  "Primary Teacher",
  "BCS",
  "Bank Job",
  "Niyogon",
  "All Job Prep",
  "Marine Engineering",
];

const emptyForm: any = {
  title: "",
  author: "",
  category: "BCS",
  description: "",
  coverImage: "",
  pdfPrice: "",
  physicalPrice: "",
  stock: "10",
  isPublished: true,
  system: "PAID",
  driveLink: "",
  pdfFile: null,
};

function getDriveId(link: string) {
  if (!link) return "";
  if (link.includes("/file/d/")) return link.split("/file/d/")[1].split("/")[0];
  if (link.includes("id=")) return link.split("id=")[1].split("&")[0];
  return link.trim();
}
function getDrivePreview(link: string) {
  const id = getDriveId(link);
  return id ? `https://drive.google.com/file/d/${id}/preview` : "";
}
function getDriveThumb(link: string) {
  const id = getDriveId(link);
  if (link.includes("drive.google.com") && id) return `https://drive.google.com/thumbnail?id=${id}&sz=w1000`;
  return link;
}

export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  // FORMAT TOGGLES - PDF ON/OFF + Physical ON/OFF
  const [pdfOn, setPdfOn] = useState(true);
  const [physicalOn, setPhysicalOn] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api<any>("/admin/books");
      const list = Array.isArray(res) ? res : res.books || res.data || [];
      setBooks(list);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load books.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setPdfOn(true);
    setPhysicalOn(false);
    setShowForm(true);
  }
  function openEdit(b: Book) {
    setEditing(b);
    const hasPhysical = b.physicalPrice != null && Number(b.physicalPrice) > 0;
    const hasPdf = b.system === "FREE" || b.driveLink ? true : (b.pdfPrice != null && String(b.pdfPrice) !== "");
    setPdfOn(hasPdf);
    setPhysicalOn(hasPhysical);
    setForm({
      title: b.title || "",
      author: b.author || "",
      category: b.category || "BCS",
      description: b.description || "",
      coverImage: b.coverImage || "",
      pdfPrice: b.pdfPrice != null ? String(b.pdfPrice) : "",
      physicalPrice: b.physicalPrice != null ? String(b.physicalPrice) : "",
      stock: b.stock != null ? String(b.stock) : "10",
      isPublished: b.isPublished !== false,
      system: b.system || (b.pdfPrice === 0 || b.driveLink ? "FREE" : "PAID"),
      driveLink: b.driveLink || "",
      pdfFile: null,
    });
    setShowForm(true);
  }
  function setField(k: string, v: any) { setForm((p: any) => ({ ...p, [k]: v })); }
  function switchSystem(sys: string) {
    setField("system", sys);
    if (sys === "FREE") { setPdfOn(true); setPhysicalOn(false); }
  }

  async function saveBook(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(""); setMessage("");
    try {
      const isFree = form.system === "FREE";
      // If both OFF, force PDF ON - a book must have at least 1 format
      const finalPdfOn = pdfOn || !physicalOn;
      const finalPhysicalOn = physicalOn;

      // FREE = JSON + Drive link
      if (isFree) {
        const body: any = {
          title: form.title.trim(),
          author: form.author.trim(),
          category: form.category,
          description: form.description.trim(),
          coverImage: form.coverImage.trim(),
          stock: finalPhysicalOn ? Number(form.stock) || 0 : 0,
          isPublished: form.isPublished,
          system: "FREE",
          driveLink: form.driveLink.trim(),
          driveFileId: getDriveId(form.driveLink.trim()),
          pdfPrice: finalPdfOn ? 0 : null,
          physicalPrice: finalPhysicalOn ? 0 : null,
        };
        if (editing) await api(`/admin/books/${editing.id}`, { method: "PUT", body });
        else await api("/admin/books", { method: "POST", body });
      } else {
        // PAID = FormData + File Upload to Server (NO Drive)
        const fd = new FormData();
        fd.append("title", form.title.trim());
        fd.append("author", form.author.trim());
        fd.append("category", form.category);
        fd.append("description", form.description.trim());
        fd.append("coverImage", form.coverImage.trim());
        fd.append("stock", finalPhysicalOn ? String(Number(form.stock) || 0) : "0");
        fd.append("isPublished", String(form.isPublished));
        fd.append("system", "PAID");
        fd.append("pdfPrice", finalPdfOn && form.pdfPrice !== "" ? String(form.pdfPrice) : "");
        fd.append("physicalPrice", finalPhysicalOn && form.physicalPrice !== "" ? String(form.physicalPrice) : "");
        if (form.pdfFile) fd.append("pdf", form.pdfFile);

        const url = editing ? `/admin/books/${editing.id}` : "/admin/books";
        const method = editing ? "PUT" : "POST";
        const res = await fetch(`/api${url}`, { method, credentials: "same-origin", body: fd, });
        if (!res.ok) throw new Error("Upload failed");
      }

      setMessage(isFree ? "FREE Book added - Drive link." : "PAID Book added - Server Upload.");
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save book.");
    } finally { setSaving(false); }
  }

  async function deleteBook(id: number) {
    if (!window.confirm("Delete this book?")) return;
    setDeletingId(id);
    try { await api(`/admin/books/${id}`, { method: "DELETE" }); setMessage("Book deleted."); await load(); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Could not delete book."); }
    finally { setDeletingId(null); }
  }

  const filtered = books.filter((b) => {
    const okCat = filter === "All" || b.category === filter;
    const q = search.toLowerCase();
    return okCat && (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
  });

  const input: React.CSSProperties = { width: "100%", padding: "10px 12px", fontSize: 14, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", color: "var(--fg)", outline: "none", boxSizing: "border-box" };
  const label: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Books</h1>
          <p style={{ fontSize: 13, color: "var(--muted)", margin: "4px 0 0" }}>{books.length} total books</p>
        </div>
        <button onClick={openAdd} style={{ padding: "10px 18px", border: "none", borderRadius: 8, background: "var(--accent)", color: "#fff", fontWeight: 600, cursor: "pointer" }}>+ Add Book</button>
      </div>

      {message && <div style={{ marginBottom: 12, padding: "10px 14px", background: "#dcfce7", color: "#166534", borderRadius: 8, fontSize: 13 }}>{message}</div>}
      {error && <div style={{ marginBottom: 12, padding: "10px 14px", background: "#fef2f2", color: "#b91c1c", borderRadius: 8, fontSize: 13 }}>{error}</div>}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or author..." style={{ ...input, maxWidth: 280 }} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ ...input, maxWidth: 200 }}>
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? <p style={{ color: "var(--muted)" }}>Loading...</p> : filtered.length === 0 ? (
        <div style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 12, padding: 32, textAlign: "center" }}>
          <p style={{ color: "var(--muted)" }}>No books yet.</p>
          <button onClick={openAdd} style={{ marginTop: 12, padding: "9px 16px", border: "none", borderRadius: 8, background: "var(--accent)", color: "#fff", fontWeight: 600, cursor: "pointer" }}>Add your first book</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {filtered.map((b) => {
            const isPhysicalCard = b.physicalPrice != null && Number(b.physicalPrice) > 0;
            return (
            <div key={b.id} style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
              {b.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={getDriveThumb(b.coverImage)} alt={b.title} style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 8 }} />
              ) : (
                <div style={{ width: "100%", height: 160, borderRadius: 8, background: "#ccfbf1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800, color: "#0f766e" }}>{b.title.slice(0, 1)}</div>
              )}
              <div>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>{b.title}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 999, background: (b.system === "FREE" || b.pdfPrice === 0) ? "#dcfce7" : "#ffedd5", color: (b.system === "FREE" || b.pdfPrice === 0) ? "#166534" : "#9a3412" }}>
                    {(b.system === "FREE" || b.pdfPrice === 0) ? "FREE - Drive" : "PAID - Server"}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{b.author} - {b.category}</div>
                {b.description && <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{b.description}</div>}
              </div>
              <div style={{ fontSize: 13, display: "flex", gap: 12, flexWrap: "wrap" }}>
                <span>PDF: {pdfOn !== undefined && (b.system === "FREE" ? "Free" : b.pdfPrice != null ? "Tk " + b.pdfPrice : "-")}</span>
                <span>Physical: {isPhysicalCard ? "Tk " + b.physicalPrice : "-"}</span>
                <span>Stock: {isPhysicalCard ? (b.stock != null ? b.stock : "-") : "-"}</span>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                <button onClick={() => openEdit(b)} style={{ flex: 1, padding: "8px", border: "1px solid var(--accent)", borderRadius: 8, background: "var(--surface)", color: "var(--accent)", fontWeight: 600, cursor: "pointer" }}>Edit</button>
                <button onClick={() => deleteBook(b.id)} disabled={deletingId === b.id} style={{ flex: 1, padding: "8px", border: "1px solid #fca5a5", borderRadius: 8, background: "#fef2f2", color: "#b91c1c", fontWeight: 600, cursor: "pointer" }}>{deletingId === b.id ? "Deleting..." : "Delete"}</button>
              </div>
            </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div onClick={() => !saving && setShowForm(false)} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(15,23,42,0.65)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 620, maxHeight: "90vh", overflowY: "auto", background: "var(--surface)", color: "var(--fg)", border: "1px solid var(--line)", borderRadius: 16, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{editing ? "Edit Book" : "Add New Book"}</h2>
              <button onClick={() => setShowForm(false)} style={{ border: "1px solid var(--line)", background: "var(--surface)", color: "var(--fg)", borderRadius: 8, width: 34, height: 34, cursor: "pointer", fontSize: 18 }}>x</button>
            </div>

            <form onSubmit={saveBook}>
              <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
                <button type="button" onClick={() => switchSystem("FREE")} style={{ flex: 1, padding: 12, borderRadius: 10, border: form.system === "FREE" ? "2px solid #16a34a" : "1px solid var(--line)", background: form.system === "FREE" ? "#dcfce7" : "var(--surface)", fontWeight: 700, cursor: "pointer" }}>FREE - Drive Demo</button>
                <button type="button" onClick={() => switchSystem("PAID")} style={{ flex: 1, padding: 12, borderRadius: 10, border: form.system === "PAID" ? "2px solid #f97316" : "1px solid var(--line)", background: form.system === "PAID" ? "#ffedd5" : "var(--surface)", fontWeight: 700, cursor: "pointer" }}>PAID - Server Secure</button>
              </div>

              {/* PDF ON/OFF + PHYSICAL ON/OFF */}
              <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                <button type="button" onClick={() => setPdfOn(!pdfOn)} style={{ flex: 1, padding: 11, borderRadius: 10, border: pdfOn ? "2px solid #dc2626" : "1px solid var(--line)", background: pdfOn ? "#fee2e2" : "var(--surface)", fontWeight: 700, cursor: "pointer" }}>
                  {pdfOn ? "✓ PDF: ON" : "PDF: OFF"}
                </button>
                <button type="button" onClick={() => setPhysicalOn(!physicalOn)} style={{ flex: 1, padding: 11, borderRadius: 10, border: physicalOn ? "2px solid #16a34a" : "1px solid var(--line)", background: physicalOn ? "#dcfce7" : "var(--surface)", fontWeight: 700, cursor: "pointer" }}>
                  {physicalOn ? "✓ Physical: ON" : "Physical: OFF"}
                </button>
              </div>

              {form.system === "FREE" && (
                <div style={{ border: "1px solid #16a34a", borderRadius: 10, padding: 14, background: "#f0fdf4", marginBottom: 14 }}>
                  <label style={label}>2. Google Drive PDF / Video Link (FREE) — Pura link paste koro</label>
                  <input value={form.driveLink} onChange={(e) => setField("driveLink", e.target.value)} style={input} placeholder="https://drive.google.com/file/d/1s7x97k6JID98Ol4Rq2jcDJ5DBR9fiGHr/view?usp=sharing" />
                  <p style={{ fontSize: 12, color: "#666", margin: "6px 0 0" }}>File ID auto: <b>{form.driveLink ? getDriveId(form.driveLink) : "-"}</b> — Drive Share: Anyone with link can view</p>
                  {form.driveLink && (
                    <iframe src={getDrivePreview(form.driveLink)} width="100%" height="280" style={{ border: "1px solid #ddd", borderRadius: 10, marginTop: 8 }} allow="autoplay" />
                  )}
                </div>
              )}

              {form.system === "PAID" && (
                <div style={{ border: "1px solid #f97316", borderRadius: 10, padding: 14, background: "#fff7ed", marginBottom: 14 }}>
                  <label style={label}>PAID PDF Upload — Server e jabe, Drive e NA</label>
                  <input type="file" accept=".pdf" onChange={(e) => setField("pdfFile", e.target.files?.[0] || null)} style={input} />
                  <p style={{ fontSize: 12, color: "#666", margin: "6px 0 0" }}>
                    {form.pdfFile ? `Selected: ${form.pdfFile.name}` : "PDF select koro. Only after PAID, only in My Library, watermark + no download."}
                  </p>
                  <p style={{ fontSize: 12, color: "#b45309", margin: "4px 0 0" }}>⚠️ PAID boi kokhono Drive e diba na — link leak hoye jabe.</p>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                <div><label style={label}>Title *</label><input required value={form.title} onChange={(e) => setField("title", e.target.value)} style={input} placeholder="Book title" /></div>
                <div><label style={label}>Author *</label><input required value={form.author} onChange={(e) => setField("author", e.target.value)} style={input} placeholder="Author name" /></div>
                <div><label style={label}>Category *</label><select value={form.category} onChange={(e) => setField("category", e.target.value)} style={input}>{CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}</select></div>
                <div>
                  <label style={label}>Cover Image URL — Drive link o cholbe</label>
                  <input value={form.coverImage} onChange={(e) => setField("coverImage", e.target.value)} style={input} placeholder="https://... or Drive link paste koro" />
                  {form.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getDriveThumb(form.coverImage)} alt="cover" style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 8, marginTop: 8 }} />
                  )}
                </div>
                {/* PDF PRICE - only if PDF ON + PAID */}
                {form.system === "PAID" && pdfOn && (
                  <div><label style={label}>PDF Price (Tk)</label><input type="number" min="0" value={form.pdfPrice} onChange={(e) => setField("pdfPrice", e.target.value)} style={input} placeholder="e.g. 199" /></div>
                )}
                {/* PHYSICAL PRICE - only if Physical ON */}
                {physicalOn && (
                  <div><label style={label}>Physical Price (Tk)</label><input type="number" min="0" value={form.physicalPrice} onChange={(e) => setField("physicalPrice", e.target.value)} style={input} placeholder="e.g. 399" /></div>
                )}
                {form.system === "FREE" && (<div><label style={label}>Price</label><input value="FREE - 0 Tk" disabled style={{ ...input, background: "#f0fdf4" }} /></div>)}
                {/* STOCK - only if Physical ON */}
                {physicalOn && (<div><label style={label}>Stock</label><input type="number" min="0" value={form.stock} onChange={(e) => setField("stock", e.target.value)} style={input} /></div>)}
                <div><label style={label}>Status</label><select value={form.isPublished ? "published" : "draft"} onChange={(e) => setField("isPublished", e.target.value === "published")} style={input}><option value="published">Published</option><option value="draft">Draft</option></select></div>
                <div style={{ gridColumn: "1 / -1" }}><label style={label}>Description</label><textarea rows={3} value={form.description} onChange={(e) => setField("description", e.target.value)} style={{ ...input, resize: "vertical" }} placeholder="Short description" /></div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
                <button type="button" onClick={() => setShowForm(false)} style={{ padding: "9px 18px", border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", color: "var(--fg)", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ padding: "9px 20px", border: "none", borderRadius: 8, background: "var(--accent)", color: "#fff", fontWeight: 600, cursor: "pointer", opacity: saving ? 0.6 : 1 }}>{saving ? "Saving..." : editing ? "Update Book" : "Add Book"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}