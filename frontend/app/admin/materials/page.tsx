"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { useLang } from "@/lib/language-context";

type Material = {
  id: number; title: string; category: string; materialType: string;
  sourceType: string; driveLink: string | null; originalName: string;
  fileSize: number; createdAt: string;
};

const CATEGORIES = ["Class 9-10","HSC 11-12","English (Basic to Advance)","Admission","Nursing","Primary Teacher","BCS","Bank Job","Niyogon","All Job Preparation"];

export default function AdminMaterialsPage() {
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);

  const getIcon = (type: string) => type === "VIDEO" ? L("ভিডিও", "Video") : type === "OTHER" ? L("ফাইল", "File") : "PDF";
  const getTypeText = (type: string) => type === "PDF" ? "PDF" : type === "VIDEO" ? L("ভিডিও", "Video") : type === "OTHER" ? L("অন্যান্য", "Other") : type;

  const [materials, setMaterials] = useState<Material[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [materialType, setMaterialType] = useState<"PDF" | "VIDEO" | "OTHER">("PDF");
  const [sourceType, setSourceType] = useState<"DRIVE" | "FILE">("DRIVE");
  const [driveLink, setDriveLink] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadMaterials = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const data: any = await api("/materials");
      setMaterials(data?.materials || (Array.isArray(data) ? data : []));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : L("স্টাডি ম্যাটেরিয়াল লোড করা যায়নি।", "Could not load study materials."));
    } finally { setLoading(false); }
  }, [lang]);

  useEffect(() => { loadMaterials(); }, [loadMaterials]);

  async function handleUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setSuccess("");
    if (!title.trim() || !category) return setError(L("শিরোনাম ও ক্যাটাগরি দিন।", "Please fill title and category."));
    if (sourceType === "DRIVE") {
      if (!driveLink.trim()) return setError(L("Google Drive লিংক পেস্ট করুন।", "Please paste Google Drive link."));
      if (!driveLink.includes("drive.google.com") && !driveLink.includes("docs.google.com")) return setError(L("সঠিক Google Drive লিংক পেস্ট করুন।", "Please paste a valid Google Drive link."));
    }
    if (sourceType === "FILE") {
      if (!file) return setError(L("একটি PDF সিলেক্ট করুন।", "Please select a PDF."));
      if (!(file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"))) return setError(L("শুধু PDF ফাইল অনুমোদিত।", "Only PDF files are allowed."));
      if (file.size > 10 * 1024 * 1024) return setError(L("PDF 10 MB বা তার কম হতে হবে।", "PDF must be 10 MB or smaller."));
    }
    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("category", category);
    formData.append("materialType", materialType);
    formData.append("sourceType", sourceType);
    if (sourceType === "DRIVE") formData.append("driveLink", driveLink.trim());
    if (sourceType === "FILE" && file) formData.append("file", file);
    setUploading(true);
    try {
      await api("/materials", { method: "POST", body: formData });
      const cat = category;
      setTitle(""); setCategory(""); setDriveLink(""); setFile(null);
      const input = document.getElementById("material-pdf") as HTMLInputElement | null;
      if (input) input.value = "";
      setSuccess(L(`স্টাডি ম্যাটেরিয়াল সফলভাবে আপলোড হয়েছে। ${cat} এর শিক্ষার্থীরা দেখতে পাবে।`, "Study material uploaded successfully. Students of " + cat + " will see it."));
      await loadMaterials();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : L("আপলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।", "Upload failed. Please try again."));
    } finally { setUploading(false); }
  }

  async function handleDelete(material: Material) {
    if (!window.confirm(L(`আপনি কি নিশ্চিত "${material.title}" মুছতে চান?`, 'Are you sure you want to delete "' + material.title + '"?'))) return;
    setError(""); setSuccess(""); setDeletingId(material.id);
    try {
      await api("/materials/" + material.id, { method: "DELETE" });
      setMaterials(materials.filter((m) => m.id !== material.id));
      setSuccess(L("স্টাডি ম্যাটেরিয়াল সফলভাবে মুছে ফেলা হয়েছে।", "Study material deleted successfully."));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : L("স্টাডি ম্যাটেরিয়াল মোছা যায়নি।", "Could not delete study material."));
    } finally { setDeletingId(null); }
  }

  function openPDF(material: Material) {
    if (material.sourceType === "DRIVE" && material.driveLink) window.open(material.driveLink, "_blank", "noopener,noreferrer");
    else window.open("/api/materials/" + material.id + "/download", "_blank", "noopener,noreferrer");
  }

  const formatSize = (m: Material) => m.sourceType === "DRIVE" ? "Drive" : (m.fileSize / (1024 * 1024)).toFixed(2) + " MB";
  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const getIconBg = (t: string) => t === "VIDEO" ? "bg-blue-500/20 text-blue-300" : t === "OTHER" ? "bg-amber-500/20 text-amber-300" : "bg-red-500/20 text-red-300";
  const inputCls = "w-full rounded-lg border border-white/10 bg-[#0B1220] px-4 py-3 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#2dd4bf]";

  return (
    <div className="min-h-screen bg-[#0B1220] text-white">
      <div className="mx-auto max-w-6xl space-y-7 px-4 py-6">
        <div>
          <h1 className="text-2xl font-black">{L("স্টাডি ম্যাটেরিয়াল", "Study Materials")}</h1>
          <p className="mt-1 text-sm text-slate-400">{L("ক্যাটাগরি অনুযায়ী PDF / ভিডিও স্টাডি ম্যাটেরিয়াল আপলোড ও পরিচালনা করুন।", "Upload and manage category-wise PDF / Video study materials.")}</p>
        </div>
        {error && <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}
        {success && <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-300">{success}</div>}
        <section className="rounded-xl border border-white/10 bg-[#10263A] p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-lg font-bold">{L("নতুন ম্যাটেরিয়াল আপলোড করুন", "Upload New Material")}</h2>
          <form onSubmit={handleUpload} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-300">{L("ম্যাটেরিয়ালের শিরোনাম", "Material Title")}</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={L("উদাহরণ: BCS প্রিলিমিনারি গণিত", "Example: BCS Preliminary Mathematics")} maxLength={200} required className={inputCls} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-300">{L("পরীক্ষার ক্যাটাগরি - কারা দেখবে?", "Exam Category - Who will see?")}</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} required className={inputCls}>
                  <option value="">{L("ক্যাটাগরি সিলেক্ট করুন", "Select category")}</option>
                  {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-300">{L("ম্যাটেরিয়ালের ধরন", "Material Type")}</label>
              <div className="flex flex-wrap gap-2">
                {[{ v: "PDF", label: "PDF" }, { v: "VIDEO", label: L("ভিডিও", "Video") }, { v: "OTHER", label: L("অন্যান্য / সাধারণ", "Other / Common") }].map((t) => (
                  <button key={t.v} type="button" onClick={() => setMaterialType(t.v as "PDF" | "VIDEO" | "OTHER")} className={"flex-1 min-w- rounded-lg border px-4 py-3 text-sm font-semibold " + (materialType === t.v ? "border-[#2dd4bf] bg-[#2dd4bf]/15 text-white" : "border-white/10 bg-[#0B1220] text-slate-300")}>{t.label}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-300">{L("কোথা থেকে আপলোড করবেন", "Upload From")}</label>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setSourceType("DRIVE")} className={"flex-1 min-w- rounded-lg border px-4 py-3 text-sm font-semibold " + (sourceType === "DRIVE" ? "border-green-500 bg-green-500/15 text-white" : "border-white/10 bg-[#0B1220] text-slate-300")}>{L("Google Drive লিংক (ফ্রি, লিমিট নেই)", "Google Drive Link (Free, No Limit)")}</button>
                <button type="button" onClick={() => setSourceType("FILE")} className={"flex-1 min-w- rounded-lg border px-4 py-3 text-sm font-semibold " + (sourceType === "FILE" ? "border-[#2dd4bf] bg-[#2dd4bf]/15 text-white" : "border-white/10 bg-[#0B1220] text-slate-300")}>{L("PDF ফাইল আপলোড (10 MB)", "Upload PDF File (10 MB)")}</button>
              </div>
            </div>
            {sourceType === "DRIVE" ? (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-300">Google Drive {L("লিংক", "Link")} *</label>
                <input type="text" value={driveLink} onChange={(e) => setDriveLink(e.target.value)} placeholder={L("Drive লিংক এখানে পেস্ট করুন... https://drive.google.com/file/d/...", "Just paste Drive link here... https://drive.google.com/file/d/...")} className={inputCls} />
                <p className="mt-2 text-xs text-slate-400">{L("Drive এ: শেয়ার - লিংক থাকলেই সবাই -", "In Drive: Share - Anyone with link -")} <b className="text-white">Viewer</b> ({L("Editor না", "not Editor")}). {L("সিস্টেম অটো শুধু দেখার প্রিভিউতে বদলে দিবে। এডিট করা যাবে না।", "System auto-converts to View-Only preview. No edit possible.")}</p>
              </div>
            ) : (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-300">{L("PDF ফাইল", "PDF File")}</label>
                <input id="material-pdf" type="file" accept=".pdf,application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} className="block w-full rounded-lg border border-white/10 bg-[#0B1220] p-3 text-sm text-slate-300 file:mr-4 file:rounded-md file:border-0 file:bg-[#2dd4bf] file:px-4 file:py-2 file:font-semibold file:text-[#0B1220]" />
                <p className="mt-2 text-xs text-slate-400">{L("শুধু PDF। সর্বোচ্চ ফাইল সাইজ: 10 MB।", "PDF only. Maximum file size: 10 MB.")}</p>
                {file && <p className="mt-2 text-sm text-green-300">{L("সিলেক্ট করা:", "Selected:")} {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)</p>}
              </div>
            )}
            <button type="submit" disabled={uploading} className="rounded-lg bg-[#2dd4bf] px-6 py-3 text-sm font-bold text-[#0B1220] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
              {uploading ? L("আপলোড হচ্ছে...", "Uploading...") : L("স্টাডি ম্যাটেরিয়াল আপলোড করুন", "Upload Study Material")}
            </button>
          </form>
        </section>
        <section className="rounded-xl border border-white/10 bg-[#10263A] shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5">
            <div>
              <h2 className="text-lg font-bold">{L("আপলোড করা ম্যাটেরিয়াল", "Uploaded Materials")}</h2>
              <p className="mt-1 text-xs text-slate-400">{L("মোট:", "Total:")} {materials.length} {L("ফাইল", "files")}</p>
            </div>
            <button type="button" onClick={loadMaterials} disabled={loading} className="rounded-lg border border-white/10 bg-[#0B1220] px-4 py-2 text-sm font-medium text-white hover:border-[#2dd4bf] disabled:opacity-50">{L("রিফ্রেশ", "Refresh")}</button>
          </div>
          {loading ? (
            <p className="p-8 text-center text-sm text-slate-400">{L("ম্যাটেরিয়াল লোড হচ্ছে...", "Loading materials...")}</p>
          ) : materials.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-3xl font-black text-[#2dd4bf]">{L("কোনো ফাইল নেই", "No Files")}</p>
              <p className="mt-3 font-semibold">{L("এখনো কোনো ম্যাটেরিয়াল আপলোড হয়নি।", "No materials uploaded yet.")}</p>
              <p className="mt-1 text-sm text-slate-400">{L("উপরের ফর্ম দিয়ে আপনার প্রথম PDF আপলোড করুন।", "Upload your first PDF using the form above.")}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w- text-left text-sm">
                <thead className="bg-[#0B1220] text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-5 py-4">{L("ম্যাটেরিয়াল", "Material")}</th>
                    <th className="px-5 py-4">{L("ক্যাটাগরি", "Category")}</th>
                    <th className="px-5 py-4">{L("ধরন", "Type")}</th>
                    <th className="px-5 py-4">{L("সাইজ", "Size")}</th>
                    <th className="px-5 py-4">{L("তারিখ", "Date")}</th>
                    <th className="px-5 py-4">{L("অ্যাকশন", "Actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {materials.map((material) => (
                    <tr key={material.id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={"flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text- font-black " + getIconBg(material.materialType || "PDF")}>{getIcon(material.materialType || "PDF")}</div>
                          <div>
                            <div className="font-semibold text-white">{material.title}</div>
                            <div className="mt-1 text-xs text-slate-400">{material.sourceType === "DRIVE" ? "Google Drive" : material.originalName}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4"><span className="rounded-full bg-[#2dd4bf]/15 px-3 py-1 text-xs font-medium text-[#2dd4bf]">{material.category}</span></td>
                      <td className="px-5 py-4"><span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">{getTypeText(material.materialType || "PDF")}</span></td>
                      <td className="px-5 py-4 text-slate-300">{formatSize(material)}</td>
                      <td className="px-5 py-4 text-slate-300">{formatDate(material.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <button type="button" onClick={() => openPDF(material)} className="font-semibold text-[#2dd4bf] hover:underline">{L("দেখুন", "View")}</button>
                          <button type="button" disabled={deletingId === material.id} onClick={() => handleDelete(material)} className="font-semibold text-red-400 hover:underline disabled:opacity-50">{deletingId === material.id ? L("মোছা হচ্ছে...", "Deleting...") : L("মুছুন", "Delete")}</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}