"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Pin,
  PinOff,
  Eye,
  EyeOff,
  Bell,
  RefreshCw,
  X,
  Save,
  Loader2,
} from "lucide-react";
import { api } from "@/lib/api";

type Notice = {
  id: number;
  title: string;
  content: string;
  isPublished: boolean;
  isPinned: boolean;
  blinkWord: string;
  createdAt: string;
  updatedAt: string;
};

export default function AdminNoticePage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [blinkWord, setBlinkWord] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  const showSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(""), 3000);
  };

  const resetForm = () => {
    setTitle("");
    setContent("");
    setBlinkWord("");
    setIsPublished(false);
    setIsPinned(false);
    setEditingId(null);
    setShowForm(false);
  };

  const fetchNotices = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError("");
      const data = await api<any>("/notices/admin");
      const list = Array.isArray(data) ? data : data.notices || [];
      setNotices(list.map((n: any) => ({
        ...n,
        isPublished: !!n.isPublished,
        isPinned: !!n.isPinned,
        // Blink Word is stored in category field in backend, so old notices still work
        blinkWord: n.blinkWord || (n.category && n.category !== "GENERAL" ? n.category : "") || "",
      })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load notices");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchNotices(); }, [fetchNotices]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (title.trim().length < 2 || content.trim().length < 2) {
      setError("Title and content must be at least 2 characters.");
      return;
    }
    try {
      setSaving(true);
      setError("");
      // Save Blink Word in both blinkWord + category so backend does not break
      const body = {
        title: title.trim(),
        content: content.trim(),
        blinkWord: blinkWord.trim().toUpperCase(),
        category: blinkWord.trim().toUpperCase() || "GENERAL",
        targetExam: "ALL",
        isPublished,
        isPinned,
      };
      if (editingId) {
        await api(`/notices/${editingId}`, { method: "PUT", body });
        showSuccess("Notice updated successfully!");
      } else {
        await api("/notices", { method: "POST", body });
        showSuccess("Notice created successfully!");
      }
      resetForm();
      await fetchNotices(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save notice");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (notice: Notice) => {
    setEditingId(notice.id);
    setTitle(notice.title);
    setContent(notice.content);
    setBlinkWord(notice.blinkWord || "");
    setIsPublished(notice.isPublished);
    setIsPinned(notice.isPinned);
    setShowForm(true);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (deletingId) return;
    if (!window.confirm("Are you sure you want to delete this notice?")) return;
    try {
      setDeletingId(id);
      setError("");
      await api(`/notices/${id}`, { method: "DELETE" });
      showSuccess("Notice deleted successfully!");
      await fetchNotices(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete notice");
    } finally {
      setDeletingId(null);
    }
  };

  const handlePublish = async (id: number) => {
    try {
      await api(`/notices/${id}/publish`, { method: "PATCH" });
      showSuccess("Notice status updated successfully!");
      await fetchNotices(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update publish status");
    }
  };

  const handlePin = async (id: number) => {
    try {
      await api(`/notices/${id}/pin`, { method: "PATCH" });
      showSuccess("Notice pin status updated!");
      await fetchNotices(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update pin status");
    }
  };

  const publishedCount = notices.filter((n) => n.isPublished).length;
  const pinnedCount = notices.filter((n) => n.isPinned).length;

  return (
    <>
      <style>{`
        @keyframes blinkWord {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.3; transform: scale(0.95); }
        }
        .blink-word { animation: blinkWord 1s infinite; }
      `}</style>
      <div className="min-h-screen p-4 sm:p-6 lg:p-8" style={{ background: "#0B1220" }}>
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(45,212,191,.15)", border: "1px solid rgba(45,212,191,.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Bell className="h-6 w-6" style={{ color: "#2dd4bf" }} />
                </span>
                <h1 className="text-2xl font-bold sm:text-3xl" style={{ color: "#fff" }}>Notice Management</h1>
              </div>
              <p className="mt-2 text-sm" style={{ color: "#94a3b8" }}>Create, manage and publish important announcements.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => fetchNotices(true)} disabled={refreshing} className="flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold disabled:opacity-60" style={{ background: "#10263A", border: "1px solid #334155", color: "#fff" }}>
                <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} /> Refresh
              </button>
              <button onClick={() => { resetForm(); setShowForm(true); setError(""); setSuccess(""); }} className="flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold" style={{ background: "#2dd4bf", color: "#0B1220" }}>
                <Plus size={18} /> Create Notice
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold" style={{ background: "rgba(239,68,68,.15)", border: "1px solid rgba(239,68,68,.4)", color: "#fca5a5" }}>
              <span>{error}</span>
              <button onClick={() => setError("")}><X size={18} /></button>
            </div>
          )}
          {success && (
            <div className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold" style={{ background: "rgba(34,197,94,.15)", border: "1px solid rgba(34,197,94,.4)", color: "#4ade80" }}>
              <span>{success}</span>
              <button onClick={() => setSuccess("")}><X size={18} /></button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl p-5" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.25)" }}>
              <p className="text-sm font-medium" style={{ color: "#94a3b8" }}>Total Notices</p>
              <h2 className="mt-2 text-3xl font-black" style={{ color: "#fff" }}>{notices.length}</h2>
            </div>
            <div className="rounded-2xl p-5" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.25)" }}>
              <p className="text-sm font-medium" style={{ color: "#94a3b8" }}>Published</p>
              <h2 className="mt-2 text-3xl font-black" style={{ color: "#2dd4bf" }}>{publishedCount}</h2>
            </div>
            <div className="rounded-2xl p-5" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.25)" }}>
              <p className="text-sm font-medium" style={{ color: "#94a3b8" }}>Pinned Notices</p>
              <h2 className="mt-2 text-3xl font-black" style={{ color: "#fbbf24" }}>{pinnedCount}</h2>
            </div>
          </div>

          {showForm && (
            <div className="rounded-2xl p-5 sm:p-6" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.25)" }}>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-black" style={{ color: "#fff" }}>{editingId ? "Edit Notice" : "Create New Notice"}</h2>
                <button onClick={resetForm} className="rounded-lg p-2" style={{ color: "#94a3b8" }}><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-bold" style={{ color: "#fff" }}>Notice Title</label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} placeholder="e.g. Model Test Sunday 8 PM" required className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={{ background: "#0B1220", border: "1px solid #334155", color: "#fff" }} />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold" style={{ color: "#fff" }}>
                    Blink Word <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 400 }}>- This word will blink in front of notice, e.g. HSC, SSC, URGENT, NEW</span>
                  </label>
                  <input type="text" value={blinkWord} onChange={(e) => setBlinkWord(e.target.value)} maxLength={20} placeholder="e.g. HSC / SSC / URGENT / NEW" className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={{ background: "#0B1220", border: "1px solid #334155", color: "#fff" }} />
                  {/* Live Preview */}
                  {blinkWord && (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs" style={{ color: "#94a3b8" }}>Preview:</span>
                      <span className="blink-word inline-block rounded-md px-2.5 py-1 text-xs font-black" style={{ background: "#fbbf24", color: "#0B1220" }}>{blinkWord.toUpperCase()}</span>
                      <span className="text-sm font-bold" style={{ color: "#fff" }}>{title || "Your Notice Title"}</span>
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {["HSC", "SSC", "ADMISSION", "BCS", "JOB", "URGENT", "NEW"].map(w => (
                      <button key={w} type="button" onClick={() => setBlinkWord(w)} className="rounded-full px-3 py-1.5 text-xs font-bold" style={blinkWord === w ? { background: "#2dd4bf", color: "#0B1220" } : { background: "#0B1220", border: "1px solid #334155", color: "#cbd5e1" }}>{w}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold" style={{ color: "#fff" }}>Notice Content</label>
                  <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={6} placeholder="Write your notice here..." required className="w-full resize-y rounded-xl px-4 py-3 text-sm outline-none" style={{ background: "#0B1220", border: "1px solid #334155", color: "#fff" }} />
                </div>
                <div className="flex flex-wrap gap-6">
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold" style={{ color: "#fff" }}>
                    <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="h-4 w-4" style={{ accentColor: "#2dd4bf" }} /> Publish immediately
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold" style={{ color: "#fff" }}>
                    <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} className="h-4 w-4" style={{ accentColor: "#2dd4bf" }} /> Pin this notice
                  </label>
                </div>
                <div className="flex flex-wrap gap-3 pt-4" style={{ borderTop: "1px solid #1e293b" }}>
                  <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold disabled:opacity-60" style={{ background: "#2dd4bf", color: "#0B1220" }}>
                    {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
                    {saving ? "Saving..." : editingId ? "Update Notice" : "Save Notice"}
                  </button>
                  <button type="button" onClick={resetForm} className="rounded-xl px-5 py-2.5 text-sm font-bold" style={{ background: "transparent", border: "1px solid #334155", color: "#fff" }}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.25)" }}>
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid #1e293b" }}>
              <h2 className="font-black" style={{ color: "#fff" }}>All Notices</h2>
              <span className="text-sm" style={{ color: "#94a3b8" }}>{notices.length} notices</span>
            </div>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <img src="/app-icon.png" alt="loading" className="h-16 w-16 animate-pulse" />
                <p className="mt-3 text-sm" style={{ color: "#94a3b8" }}>Loading notices...</p>
              </div>
            ) : notices.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <Bell className="mx-auto h-12 w-12" style={{ color: "#334155" }} />
                <h3 className="mt-4 font-bold" style={{ color: "#fff" }}>No notices found</h3>
                <p className="mt-1 text-sm" style={{ color: "#94a3b8" }}>Create your first notice to get started.</p>
              </div>
            ) : (
              <div style={{ borderTop: "1px solid #1e293b" }}>
                {notices.map((notice) => (
                  <div key={notice.id} className="p-5" style={{ borderBottom: "1px solid #1e293b" }}>
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Blink Word - First Word - Blinks */}
                          {notice.blinkWord && (
                            <span className="blink-word inline-block rounded-md px-2.5 py-1 text-xs font-black" style={{ background: "#fbbf24", color: "#0B1220" }}>
                              {notice.blinkWord}
                            </span>
                          )}
                          <h3 className="wrap-break-word text-base font-bold" style={{ color: "#fff" }}>{notice.title}</h3>
                          {notice.isPinned && <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: "rgba(251,191,36,.15)", color: "#fbbf24", border: "1px solid rgba(251,191,36,.4)" }}>Pinned</span>}
                          <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={notice.isPublished ? { background: "rgba(34,197,94,.15)", color: "#4ade80", border: "1px solid rgba(34,197,94,.4)" } : { background: "rgba(251,191,36,.15)", color: "#fbbf24", border: "1px solid rgba(251,191,36,.4)" }}>{notice.isPublished ? "Published" : "Draft"}</span>
                        </div>
                        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6" style={{ color: "#cbd5e1" }}>{notice.content}</p>
                        <p className="mt-3 text-xs" style={{ color: "#64748b" }}>Created: {new Date(notice.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</p>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <button onClick={() => handlePublish(notice.id)} title={notice.isPublished ? "Unpublish" : "Publish"} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold" style={{ background: "#0B1220", border: "1px solid #334155", color: "#fff" }}>
                          {notice.isPublished ? <><EyeOff size={15} /> Unpublish</> : <><Eye size={15} /> Publish</>}
                        </button>
                        <button onClick={() => handlePin(notice.id)} title={notice.isPinned ? "Unpin" : "Pin"} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold" style={{ background: "rgba(251,191,36,.12)", border: "1px solid rgba(251,191,36,.4)", color: "#fbbf24" }}>
                          {notice.isPinned ? <><PinOff size={15} /> Unpin</> : <><Pin size={15} /> Pin</>}
                        </button>
                        <button onClick={() => handleEdit(notice)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold" style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)", color: "#2dd4bf" }}><Pencil size={15} /> Edit</button>
                        <button onClick={() => handleDelete(notice.id)} disabled={deletingId === notice.id} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold disabled:opacity-60" style={{ background: "rgba(239,68,68,.12)", border: "1px solid rgba(239,68,68,.4)", color: "#f87171" }}>
                          {deletingId === notice.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />} Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}