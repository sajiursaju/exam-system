"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";

type Material = {
  id: number;
  title: string;
  category: string;
  materialType: string; // PDF | VIDEO | OTHER
  sourceType: string; // FILE | DRIVE
  driveLink: string | null;
  originalName: string;
  fileSize: number;
  createdAt: string;
};

const CATEGORIES = [
  "Class 9-10",
  "HSC 11-12",
  "English (Basic to Advance)",
  "Admission",
  "Nursing",
  "Primary Teacher",
  "BCS",
  "Bank Job",
  "Niyogon",
  "All Job Preparation",
];

function getIcon(type: string) {
  if (type === "VIDEO") return "🎥";
  if (type === "OTHER") return "📁";
  return "📄";
}

function getIconBg(type: string) {
  if (type === "VIDEO") return "bg-blue-100";
  if (type === "OTHER") return "bg-amber-100";
  return "bg-red-100";
}

export default function AdminMaterialsPage() {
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
    setLoading(true);
    setError("");
    try {
      const data = await api<{ materials: Material[] }>("/materials");
      setMaterials(data.materials);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load study materials.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMaterials();
  }, [loadMaterials]);

  async function handleUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim() || !category) {
      setError("Please fill title and category.");
      return;
    }

    // DRIVE validation - just paste link
    if (sourceType === "DRIVE") {
      if (!driveLink.trim()) {
        setError("Please paste Google Drive link.");
        return;
      }
      if (!driveLink.includes("drive.google.com") && !driveLink.includes("docs.google.com")) {
        setError("Please paste a valid Google Drive link.");
        return;
      }
    }

    // FILE validation - old way
    if (sourceType === "FILE") {
      if (!file) {
        setError("Please select a PDF.");
        return;
      }
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        setError("Only PDF files are allowed.");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError("PDF must be 10 MB or smaller.");
        return;
      }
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
      setTitle("");
      setCategory("");
      setDriveLink("");
      setFile(null);
      const input = document.getElementById("material-pdf") as HTMLInputElement | null;
      if (input) input.value = "";
      setSuccess("Study material uploaded successfully. Students of " + category + " will see it.");
      await loadMaterials();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(material: Material) {
    const confirmed = window.confirm(`Are you sure you want to delete "${material.title}"?`);
    if (!confirmed) return;
    setError("");
    setSuccess("");
    setDeletingId(material.id);
    try {
      await api(`/materials/${material.id}`, { method: "DELETE" });
      setMaterials((previous) => previous.filter((item) => item.id !== material.id));
      setSuccess("Study material deleted successfully.");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not delete study material.");
    } finally {
      setDeletingId(null);
    }
  }

  function openPDF(material: Material) {
    // DRIVE -> open preview link (View Only, no edit)
    if (material.sourceType === "DRIVE" && material.driveLink) {
      window.open(material.driveLink, "_blank", "noopener,noreferrer");
    } else {
      window.open(`/api/materials/${material.id}/download`, "_blank", "noopener,noreferrer");
    }
  }

  function formatSize(material: Material) {
    if (material.sourceType === "DRIVE") return "Drive";
    return `${(material.fileSize / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">📚 Study Materials</h1>
        <p className="mt-1 text-sm text-slate-500">Upload and manage category-wise PDF / Video study materials.</p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{success}</div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="mb-5 text-lg font-bold text-slate-800">Upload New Material</h2>
        <form onSubmit={handleUpload} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Material Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Example: BCS Preliminary Mathematics"
                maxLength={200}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Exam Category - Who will see?</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="">Select category</option>
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>
          </div>

          {/* MATERIAL TYPE */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Material Type</label>
            <div className="flex gap-2">
              {[
                { v: "PDF", label: "📄 PDF", active: "border-indigo-600 bg-red-50" },
                { v: "VIDEO", label: "🎥 Video", active: "border-indigo-600 bg-blue-50" },
                { v: "OTHER", label: "📁 Other / Common", active: "border-indigo-600 bg-amber-50" },
              ].map((t) => (
                <button
                  key={t.v}
                  type="button"
                  onClick={() => setMaterialType(t.v as "PDF" | "VIDEO" | "OTHER")}
                  className={`flex-1 rounded-lg border px-4 py-3 text-sm font-semibold ${materialType === t.v ? t.active : "border-slate-300 bg-white"}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* SOURCE TYPE */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Upload From</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSourceType("DRIVE")}
                className={`flex-1 rounded-lg border px-4 py-3 text-sm font-semibold ${sourceType === "DRIVE" ? "border-green-600 bg-green-50" : "border-slate-300 bg-white"}`}
              >
                🔗 Google Drive Link (Free, No Limit)
              </button>
              <button
                type="button"
                onClick={() => setSourceType("FILE")}
                className={`flex-1 rounded-lg border px-4 py-3 text-sm font-semibold ${sourceType === "FILE" ? "border-indigo-600 bg-indigo-50" : "border-slate-300 bg-white"}`}
              >
                📄 Upload PDF File (10 MB)
              </button>
            </div>
          </div>

          {sourceType === "DRIVE" ? (
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Google Drive Link *</label>
              <input
                type="text"
                value={driveLink}
                onChange={(e) => setDriveLink(e.target.value)}
                placeholder="Just paste Drive link here... https://drive.google.com/file/d/..."
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-500"
              />
              <p className="mt-2 text-xs text-slate-500">
                In Drive: Share - Anyone with link - <b>Viewer</b> (not Editor). System auto-converts to View-Only preview. No edit possible.
              </p>
            </div>
          ) : (
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">PDF File</label>
              <input
                id="material-pdf"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full rounded-lg border border-slate-300 p-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-semibold file:text-indigo-700"
              />
              <p className="mt-2 text-xs text-slate-500">PDF only. Maximum file size: 10 MB.</p>
              {file && (
                <p className="mt-2 text-sm text-green-700">
                  Selected: {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "⬆ Upload Study Material"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Uploaded Materials</h2>
            <p className="mt-1 text-xs text-slate-500">Total: {materials.length} files</p>
          </div>
          <button
            type="button"
            onClick={loadMaterials}
            disabled={loading}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading materials...</p>
        ) : materials.length === 0 ? (
          <div className="p-10 text-center">
            <div className="text-4xl">📄</div>
            <p className="mt-3 font-semibold text-slate-700">No materials uploaded yet.</p>
            <p className="mt-1 text-sm text-slate-500">Upload your first PDF using the form above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w- text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Material</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Size</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {materials.map((material) => (
                  <tr key={material.id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xl ${getIconBg(material.materialType || "PDF")}`}>
                          {getIcon(material.materialType || "PDF")}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800">{material.title}</div>
                          <div className="mt-1 text-xs text-slate-400">
                            {material.sourceType === "DRIVE" ? "🔗 Google Drive" : material.originalName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">{material.category}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                        {material.materialType || "PDF"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{formatSize(material)}</td>
                    <td className="px-5 py-4 text-slate-600">{formatDate(material.createdAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => openPDF(material)} className="font-semibold text-indigo-600 hover:underline">View</button>
                        <button
                          type="button"
                          disabled={deletingId === material.id}
                          onClick={() => handleDelete(material)}
                          className="font-semibold text-red-600 hover:underline disabled:opacity-50"
                        >
                          {deletingId === material.id ? "Deleting..." : "Delete"}
                        </button>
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
  );
}