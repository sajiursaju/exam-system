"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useLang } from "@/lib/language-context";

type Book = {
  id: number; title: string; author: string; category: string;
  description?: string; coverImage?: string; pdfPrice?: number;
  physicalPrice?: number; stock?: number; isPublished?: boolean;
  system?: string; driveLink?: string; driveFileId?: string;
  pdfFile?: string; pdfFileName?: string; createdAt?: string;
};

const CATEGORIES = ["Class 9-10","HSC 11-12","English","Admission","Nursing","Primary Teacher","BCS","Bank Job","Niyogon","All Job Prep","Marine Engineering"];

const emptyForm: any = {
  title: "", author: "", category: "BCS", description: "", coverImage: "",
  pdfPrice: "", physicalPrice: "", stock: "10", isPublished: true,
  system: "PAID", driveLink: "", pdfFile: null, existingPdfFile: "",
};

function getDriveId(link: string) {
  if (!link) return "";
  if (link.includes("/file/d/")) { const p = link.split("/file/d/"); if (p.length > 1) return p[1].split("/")[0]; }
  if (link.includes("id=")) { const p = link.split("id="); if (p.length > 1) return p[1].split("&")[0]; }
  return link.trim();
}
function getDrivePreview(link: string) { const id = getDriveId(link); return id ? "https://drive.google.com/file/d/" + id + "/preview" : ""; }
function getDriveThumb(link: string) { const id = getDriveId(link); if (link.includes("drive.google.com") && id) return "https://drive.google.com/thumbnail?id=" + id + "&sz=w1000"; return link; }

export default function AdminBooksPage() {
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);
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
  const [pdfOn, setPdfOn] = useState(true);
  const [physicalOn, setPhysicalOn] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res: any = await api("/admin/books");
      let list: Book[] = [];
      if (Array.isArray(res)) list = res;
      else if (res && res.books) list = res.books;
      else if (res && res.data) list = res.data;
      setBooks(list);
    } catch (e) {
      if (e instanceof ApiError) setError(e.message);
      else setError(L("বই লোড করা যায়নি।", "Could not load books."));
    } finally { setLoading(false); }
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  function openAdd() { setEditing(null); setForm(emptyForm); setPdfOn(true); setPhysicalOn(false); setShowForm(true); setError(""); setMessage(""); }

  function openEdit(b: Book) {
    setEditing(b);
    const hasPhysical = b.physicalPrice !== null && b.physicalPrice !== undefined && Number(b.physicalPrice) > 0;
    let hasPdf = false;
    if (b.system === "FREE") hasPdf = true;
    else if (b.pdfPrice !== null && b.pdfPrice !== undefined && String(b.pdfPrice) !== "") hasPdf = true;
    else if (b.driveLink) hasPdf = true;
    else if ((b as any).pdfFile) hasPdf = true;
    setPdfOn(hasPdf); setPhysicalOn(hasPhysical);
    setForm({
      title: b.title || "", author: b.author || "", category: b.category || "BCS",
      description: b.description || "", coverImage: b.coverImage || "",
      pdfPrice: b.pdfPrice !== null && b.pdfPrice !== undefined ? String(b.pdfPrice) : "",
      physicalPrice: b.physicalPrice !== null && b.physicalPrice !== undefined ? String(b.physicalPrice) : "",
      stock: b.stock !== null && b.stock !== undefined ? String(b.stock) : "10",
      isPublished: b.isPublished !== false, system: b.system || "PAID",
      driveLink: b.driveLink || "", pdfFile: null,
      existingPdfFile: (b as any).pdfFile || (b as any).pdfFileName || "",
    });
    setShowForm(true);
  }

  function setField(k: string, v: any) { setForm((p: any) => ({ ...p, [k]: v })); }
  function switchSystem(sys: string) { setField("system", sys); if (sys === "FREE") { setPdfOn(true); setPhysicalOn(false); } }
  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) { setField("pdfFile", e.target.files?.[0] || null); }

  async function saveBook(e: React.FormEvent) {
    e.preventDefault(); if (saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const isFree = form.system === "FREE";
      const finalPdfOn = pdfOn || !physicalOn;
      const finalPhysicalOn = physicalOn;
      if (!String(form.title).trim()) throw new Error(L("শিরোনাম লাগবে", "Title lagbe"));
      if (isFree && finalPdfOn && !String(form.driveLink).trim()) throw new Error(L("ফ্রি বইয়ের জন্য Google Drive লিংক লাগবে", "FREE book er jonno Google Drive link lagbe"));
      if (!isFree && finalPdfOn && !editing && !form.pdfFile) throw new Error(L("পেইড PDF এর জন্য PDF ফাইল আপলোড করো - সার্ভারে যাবে", "PAID PDF er jonno PDF file upload koro - Server e jabe"));
      if (finalPhysicalOn && (!form.physicalPrice || Number(form.physicalPrice) <= 0)) throw new Error(L("ফিজিক্যাল চালু থাকলে ফিজিক্যাল দাম ০ এর বেশি দিতে হবে", "Physical ON thakle Physical Price > 0 dite hobe"));

      if (isFree) {
        const body: any = {
          title: String(form.title).trim(), author: String(form.author).trim(), category: form.category,
          description: String(form.description).trim(), coverImage: String(form.coverImage).trim(),
          stock: finalPhysicalOn ? Number(form.stock) || 0 : 0, isPublished: form.isPublished,
          system: "FREE", driveLink: String(form.driveLink).trim(),
          driveFileId: getDriveId(String(form.driveLink).trim()),
          pdfPrice: finalPdfOn ? 0 : null,
          physicalPrice: finalPhysicalOn ? Number(form.physicalPrice) || 0 : null, pdfFile: null,
        };
        if (editing) await api("/admin/books/" + editing.id, { method: "PUT", body });
        else await api("/admin/books", { method: "POST", body });
      } else {
        const fd = new FormData();
        fd.append("title", String(form.title).trim());
        fd.append("author", String(form.author).trim());
        fd.append("category", form.category);
        fd.append("description", String(form.description).trim());
        fd.append("coverImage", String(form.coverImage).trim());
        fd.append("stock", finalPhysicalOn ? String(Number(form.stock) || 0) : "0");
        fd.append("isPublished", String(form.isPublished));
        fd.append("system", "PAID");
        fd.append("pdfPrice", finalPdfOn && form.pdfPrice !== "" ? String(form.pdfPrice) : "");
        fd.append("physicalPrice", finalPhysicalOn && form.physicalPrice !== "" ? String(form.physicalPrice) : "");
        fd.append("driveLink", "");
        if (form.pdfFile) fd.append("pdfFile", form.pdfFile);
        if (editing) await api("/admin/books/" + editing.id, { method: "PUT", body: fd });
        else await api("/admin/books", { method: "POST", body: fd });
      }
      setMessage(isFree ? L("ফ্রি বই সেভ হয়েছে - Drive লিংক।", "FREE Book saved - Drive link.") : L("পেইড বই সেভ হয়েছে - সার্ভার আপলোড।", "PAID Book saved - Server Upload."));
      setShowForm(false); await load();
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else if (err instanceof Error) setError(err.message);
      else setError(L("বই সেভ করা যায়নি।", "Could not save book."));
    } finally { setSaving(false); }
  }

  async function deleteBook(id: number) {
    if (!window.confirm(L("এই বইটি মুছবেন?", "Delete this book?"))) return;
    setDeletingId(id);
    try { await api("/admin/books/" + id, { method: "DELETE" }); setMessage(L("বই মুছে ফেলা হয়েছে।", "Book deleted.")); await load(); }
    catch (err) { if (err instanceof ApiError) setError(err.message); else setError(L("বই মোছা যায়নি।", "Could not delete book.")); }
    finally { setDeletingId(null); }
  }

  const filtered = books.filter((b) => (filter === "All" || b.category === filter) && (!search || b.title.toLowerCase().includes(search.toLowerCase()) || (b.author || "").toLowerCase().includes(search.toLowerCase())));

  const input: React.CSSProperties = { width: "100%", padding: "10px 12px", fontSize: 14, border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, background: "#0B1220", color: "#fff", outline: "none", boxSizing: "border-box" };
  const label: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#e2e8f0" };
  const navLink: React.CSSProperties = { color: "#e2e8f0", textDecoration: "none", padding: "6px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600 };

  return (
    <div className="min-h-screen bg-[#0B1220] text-white">
      <div style={{ background: "#0B1220", borderBottom: "1px solid rgba(255,255,255,0.1)", padding: "12px 16px", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", position: "sticky", top: 0, zIndex: 50 }}>
        <a href="/admin/dashboard" style={{ ...navLink, color: "#2dd4bf", fontWeight: 800 }}>← {L("ড্যাশবোর্ড", "Dashboard")}</a>
        <a href="/admin/books" style={{ ...navLink, background: "#2dd4bf", color: "#0B1220", fontWeight: 800 }}>{L("বই", "Books")}</a>
        <a href="/admin/book-orders" style={navLink}>{L("অর্ডার", "Orders")}</a>
        <a href="/admin/payments" style={navLink}>{L("পেমেন্ট", "Payments")}</a>
        <a href="/admin/settings" style={navLink}>{L("সেটিংস", "Settings")}</a>
        <a href="/books" style={{ ...navLink, marginLeft: "auto", border: "1px solid rgba(255,255,255,0.15)" }}>{L("শপ দেখুন", "View Shop")} →</a>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>{L("বই", "Books")}</h1>
            <p style={{ fontSize: 13, color: "#94a3b8", margin: "4px 0 0" }}>{books.length} {L("মোট বই", "total books")}</p>
          </div>
          <button onClick={openAdd} style={{ padding: "10px 18px", border: "none", borderRadius: 8, background: "#2dd4bf", color: "#0B1220", fontWeight: 800, cursor: "pointer" }}>+ {L("বই যোগ করুন", "Add Book")}</button>
        </div>

        {message && <div style={{ marginBottom: 12, padding: "10px 14px", background: "#14532d", color: "#dcfce7", borderRadius: 8, fontSize: 13 }}>{message}</div>}
        {error && <div style={{ marginBottom: 12, padding: "10px 14px", background: "#7f1d1d", color: "#fecaca", borderRadius: 8, fontSize: 13 }}>{error}</div>}

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={L("শিরোনাম বা লেখক খুঁজুন...", "Search title or author...")} style={{ ...input, maxWidth: 280 }} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ ...input, maxWidth: 200 }}>
            <option value="All">{L("সব ক্যাটাগরি", "All Categories")}</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {loading ? <p style={{ color: "#94a3b8" }}>{L("লোড হচ্ছে...", "Loading...")}</p> : filtered.length === 0 ? (
          <div style={{ background: "#10263A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: 32, textAlign: "center" }}>
            <p style={{ color: "#94a3b8" }}>{L("এখনো কোনো বই নেই।", "No books yet.")}</p>
            <button onClick={openAdd} style={{ marginTop: 12, padding: "9px 16px", border: "none", borderRadius: 8, background: "#2dd4bf", color: "#0B1220", fontWeight: 800, cursor: "pointer" }}>{L("আপনার প্রথম বই যোগ করুন", "Add your first book")}</button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
            {filtered.map((b) => {
              const isPhysicalCard = b.physicalPrice !== null && b.physicalPrice !== undefined && Number(b.physicalPrice) > 0;
              const isFreeCard = b.system === "FREE" || b.pdfPrice === 0;
              const pdfText = isFreeCard ? L("ফ্রি", "Free") : b.pdfPrice !== null && b.pdfPrice !== undefined ? "Tk " + b.pdfPrice : "-";
              return (
                <div key={b.id} style={{ background: "#10263A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                  {b.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getDriveThumb(b.coverImage)} alt={b.title} style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 8 }} />
                  ) : (
                    <div style={{ width: "100%", height: 160, borderRadius: 8, background: "#0B1220", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800, color: "#2dd4bf" }}>{b.title.slice(0, 1)}</div>
                  )}
                  <div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: 15 }}>{b.title}</span>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 999, background: isFreeCard ? "#14532d" : "#7c2d12", color: isFreeCard ? "#bbf7d0" : "#fed7aa" }}>
                        {isFreeCard ? L("ফ্রি - Drive", "FREE - Drive") : L("পেইড - সার্ভার", "PAID - Server")}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>{b.author} - {b.category}</div>
                    {b.description && <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{b.description}</div>}
                  </div>
                  <div style={{ fontSize: 13, display: "flex", gap: 12, flexWrap: "wrap", color: "#e2e8f0" }}>
                    <span>PDF: {pdfText}</span>
                    <span>{L("ফিজিক্যাল:", "Physical:")} {isPhysicalCard ? "Tk " + b.physicalPrice : "-"}</span>
                    <span>{L("স্টক:", "Stock:")} {isPhysicalCard ? (b.stock ?? "-") : "-"}</span>
                  </div>
                  {b.system === "PAID" && (b as any).pdfFile && <div style={{ fontSize: 11, color: "#94a3b8", wordBreak: "break-all" }}>{L("সার্ভার PDF:", "Server PDF:")} {String((b as any).pdfFile).split("/").pop()}</div>}
                  {b.system === "FREE" && b.driveLink && <div style={{ fontSize: 11, color: "#94a3b8", wordBreak: "break-all" }}>Drive: {getDriveId(b.driveLink)}</div>}
                  <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                    <button onClick={() => openEdit(b)} style={{ flex: 1, padding: "8px", border: "1px solid #2dd4bf", borderRadius: 8, background: "#0B1220", color: "#2dd4bf", fontWeight: 700, cursor: "pointer" }}>{L("এডিট", "Edit")}</button>
                    <button onClick={() => deleteBook(b.id)} disabled={deletingId === b.id} style={{ flex: 1, padding: "8px", border: "1px solid #fca5a5", borderRadius: 8, background: "#7f1d1d", color: "#fecaca", fontWeight: 700, cursor: "pointer" }}>{deletingId === b.id ? L("মোছা হচ্ছে...", "Deleting...") : L("মুছুন", "Delete")}</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {showForm && (
          <div onClick={() => { if (!saving) setShowForm(false); }} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
            <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 620, maxHeight: "90vh", overflowY: "auto", background: "#10263A", color: "#fff", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 16, padding: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>{editing ? L("বই এডিট করুন", "Edit Book") : L("নতুন বই যোগ করুন", "Add New Book")}</h2>
                <button onClick={() => setShowForm(false)} style={{ border: "1px solid rgba(255,255,255,0.15)", background: "#0B1220", color: "#fff", borderRadius: 8, width: 34, height: 34, cursor: "pointer", fontSize: 18 }}>x</button>
              </div>

              <form onSubmit={saveBook}>
                <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
                  <button type="button" onClick={() => switchSystem("FREE")} style={{ flex: 1, padding: 12, borderRadius: 10, border: form.system === "FREE" ? "2px solid #16a34a" : "1px solid rgba(255,255,255,0.15)", background: form.system === "FREE" ? "#14532d" : "#0B1220", color: "#fff", fontWeight: 700, cursor: "pointer" }}>{L("ফ্রি - Drive ডেমো", "FREE - Drive Demo")}</button>
                  <button type="button" onClick={() => switchSystem("PAID")} style={{ flex: 1, padding: 12, borderRadius: 10, border: form.system === "PAID" ? "2px solid #f97316" : "1px solid rgba(255,255,255,0.15)", background: form.system === "PAID" ? "#7c2d12" : "#0B1220", color: "#fff", fontWeight: 700, cursor: "pointer" }}>{L("পেইড - সার্ভার সিকিউর", "PAID - Server Secure")}</button>
                </div>

                <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                  <button type="button" onClick={() => setPdfOn(!pdfOn)} style={{ flex: 1, padding: 11, borderRadius: 10, border: pdfOn ? "2px solid #dc2626" : "1px solid rgba(255,255,255,0.15)", background: pdfOn ? "#7f1d1d" : "#0B1220", color: "#fff", fontWeight: 700, cursor: "pointer" }}>PDF: {pdfOn ? L("চালু", "ON") : L("বন্ধ", "OFF")}</button>
                  <button type="button" onClick={() => setPhysicalOn(!physicalOn)} style={{ flex: 1, padding: 11, borderRadius: 10, border: physicalOn ? "2px solid #16a34a" : "1px solid rgba(255,255,255,0.15)", background: physicalOn ? "#14532d" : "#0B1220", color: "#fff", fontWeight: 700, cursor: "pointer" }}>{L("ফিজিক্যাল:", "Physical:")} {physicalOn ? L("চালু", "ON") : L("বন্ধ", "OFF")}</button>
                </div>

                {form.system === "FREE" && (
                  <div style={{ border: "1px solid #16a34a", borderRadius: 10, padding: 14, background: "#0B1220", marginBottom: 14 }}>
                    <label style={label}>{L("Google Drive PDF / ভিডিও লিংক (ফ্রি) - পুরো লিংক পেস্ট করো", "Google Drive PDF / Video Link (FREE) - Full link paste koro")}</label>
                    <input value={form.driveLink} onChange={(e) => setField("driveLink", e.target.value)} style={input} placeholder="https://drive.google.com/file/d/..." />
                    <p style={{ fontSize: 12, color: "#94a3b8", margin: "6px 0 0" }}>{L("ফাইল ID অটো:", "File ID auto:")} <b style={{ color: "#fff" }}>{form.driveLink ? getDriveId(form.driveLink) : "-"}</b> - {L("Drive শেয়ার: লিংক থাকলেই সবাই দেখতে পারবে", "Drive Share: Anyone with link can view")}</p>
                    {form.driveLink && <iframe src={getDrivePreview(form.driveLink)} width="100%" height="280" style={{ border: "1px solid #333", borderRadius: 10, marginTop: 8 }} allow="autoplay" />}
                  </div>
                )}

                {form.system === "PAID" && (
                  <div style={{ border: "1px solid #f97316", borderRadius: 10, padding: 14, background: "#0B1220", marginBottom: 14 }}>
                    <label style={label}>{L("পেইড PDF আপলোড - সার্ভারে যাবে, Drive এ না", "PAID PDF Upload - Server e jabe, Drive e NA")}</label>
                    <input type="file" accept=".pdf" onChange={onFileChange} style={input} />
                    <p style={{ fontSize: 12, color: "#94a3b8", margin: "6px 0 0" }}>
                      {form.pdfFile ? L("সিলেক্ট করা:", "Selected:") + " " + form.pdfFile.name : form.existingPdfFile ? L("ইতিমধ্যে আপলোড:", "Already uploaded:") + " " + String(form.existingPdfFile).split("/").pop() + " - " + L("নতুন ফাইল না দিলে আগেরটা থাকবে", "new file na dile ager ta thakbe") : L("PDF সিলেক্ট করো। শুধু পেইড হওয়ার পর, শুধু আমার লাইব্রেরিতে।", "PDF select koro. Only after PAID, only in My Library.")}
                    </p>
                    <p style={{ fontSize: 12, color: "#fdba74", margin: "4px 0 0" }}>{L("পেইড বই কখনো Drive এ দিবা না - লিংক লিক হয়ে যাবে।", "PAID boi kokhono Drive e diba na - link leak hoye jabe.")}</p>
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                  <div><label style={label}>{L("শিরোনাম", "Title")} *</label><input required value={form.title} onChange={(e) => setField("title", e.target.value)} style={input} placeholder={L("বইয়ের শিরোনাম", "Book title")} /></div>
                  <div><label style={label}>{L("লেখক", "Author")} *</label><input required value={form.author} onChange={(e) => setField("author", e.target.value)} style={input} placeholder={L("লেখকের নাম", "Author name")} /></div>
                  <div><label style={label}>{L("ক্যাটাগরি", "Category")} *</label><select value={form.category} onChange={(e) => setField("category", e.target.value)} style={input}>{CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}</select></div>
                  <div>
                    <label style={label}>{L("কভার ছবির URL - Drive লিংকও চলবে", "Cover Image URL - Drive link o cholbe")}</label>
                    <input value={form.coverImage} onChange={(e) => setField("coverImage", e.target.value)} style={input} placeholder={L("https://... অথবা Drive লিংক পেস্ট করো", "https://... or Drive link paste koro")} />
                    {form.coverImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={getDriveThumb(form.coverImage)} alt="cover" style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 8, marginTop: 8 }} />
                    )}
                  </div>
                  {form.system === "PAID" && pdfOn && <div><label style={label}>{L("PDF দাম (টাকা)", "PDF Price (Tk)")}</label><input type="number" min="0" value={form.pdfPrice} onChange={(e) => setField("pdfPrice", e.target.value)} style={input} placeholder="e.g. 199" /></div>}
                  {physicalOn && <div><label style={label}>{L("ফিজিক্যাল দাম (টাকা)", "Physical Price (Tk)")}</label><input type="number" min="0" value={form.physicalPrice} onChange={(e) => setField("physicalPrice", e.target.value)} style={input} placeholder="e.g. 399" /></div>}
                  {form.system === "FREE" && <div><label style={label}>{L("PDF দাম", "PDF Price")}</label><input value={L("ফ্রি - ০ টাকা", "FREE - 0 Tk")} disabled style={{ ...input, background: "#0B1220", color: "#94a3b8" }} /></div>}
                  {physicalOn && <div><label style={label}>{L("স্টক", "Stock")}</label><input type="number" min="0" value={form.stock} onChange={(e) => setField("stock", e.target.value)} style={input} /></div>}
                  <div><label style={label}>{L("স্ট্যাটাস", "Status")}</label><select value={form.isPublished ? "published" : "draft"} onChange={(e) => setField("isPublished", e.target.value === "published")} style={input}><option value="published">{L("প্রকাশিত", "Published")}</option><option value="draft">{L("ড্রাফট", "Draft")}</option></select></div>
                  <div style={{ gridColumn: "1 / -1" }}><label style={label}>{L("বর্ণনা", "Description")}</label><textarea rows={3} value={form.description} onChange={(e) => setField("description", e.target.value)} style={{ ...input, resize: "vertical" }} placeholder={L("ছোট বর্ণনা", "Short description")} /></div>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
                  <button type="button" onClick={() => setShowForm(false)} style={{ padding: "9px 18px", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, background: "#0B1220", color: "#fff", fontWeight: 700, cursor: "pointer" }}>{L("বাতিল", "Cancel")}</button>
                  <button type="submit" disabled={saving} style={{ padding: "9px 20px", border: "none", borderRadius: 8, background: "#2dd4bf", color: "#0B1220", fontWeight: 800, cursor: "pointer", opacity: saving ? 0.6 : 1 }}>{saving ? L("সেভ হচ্ছে...", "Saving...") : editing ? L("বই আপডেট করুন", "Update Book") : L("বই যোগ করুন", "Add Book")}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}