"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { errMsg } from "@/lib/format";
import { Notice } from "@/components/ui";

type User = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: "ADMIN" | "TEACHER" | "STUDENT";
  status: string;
  createdAt: string;
  targetExam?: string | null;
  institute?: string | null;
};

const CATEGORIES = [
  "All Students", "Class 9-10", "HSC 11-12", "English (Basic to Advance)",
  "Admission", "Nursing", "Primary Teacher", "BCS", "Bank Job",
  "Niyogon", "All Job Preparation", "AI & Software Development",
];

type SortKey = "name" | "createdAt" | "status" | "targetExam";
const PAGE_SIZE = 10;

export default function UsersPanel() {
  const [users, setUsers] = useState<User[]>([]);
  const [filterRole, setFilterRole] = useState<"ALL" | "STUDENT" | "TEACHER">("STUDENT");
  const [selectedCategory, setSelectedCategory] = useState("All Students");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "PENDING" | "DEACTIVATED">("ALL");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [downloadCategory, setDownloadCategory] = useState("All");

  async function loadUsers() {
    try {
      const { users } = await api<{ users: User[] }>("/users");
      setUsers(users);
    } catch (err) { setError(errMsg(err)); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadUsers(); }, []);
  useEffect(() => { setPage(1); }, [search, filterRole, selectedCategory, statusFilter, sortKey, sortDir]);

  async function updateStatus(id: number, role: string, newStatus: string) {
    setBusyId(id); setError(""); setNotice("");
    try {
      await api(`/users/${id}/status`, { method: "PATCH", body: { role, status: newStatus } });
      setNotice(`✅ Status updated to ${newStatus}.`);
      await loadUsers();
    } catch (err) { setError(errMsg(err)); } finally { setBusyId(null); }
  }

  async function deleteUser(id: number, role: string) {
    if (!confirm("Are you sure? This will permanently delete the user and all their data.")) return;
    setBusyId(id);
    try {
      await api(`/users/${id}?role=${role}`, { method: "DELETE" });
      setNotice("User deleted.");
      await loadUsers();
    } catch (err) { setError(errMsg(err)); } finally { setBusyId(null); }
  }

  function copyPhone(u: User) {
    if (!u.phone) return;
    navigator.clipboard.writeText(u.phone);
    setCopiedId(u.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const list = users.filter(u => {
      if (filterRole !== "ALL" && u.role !== filterRole) return false;
      if (statusFilter !== "ALL" && u.status !== statusFilter) return false;
      if ((filterRole === "STUDENT" || filterRole === "ALL") && u.role === "STUDENT" && selectedCategory !== "All Students") {
        if (!u.targetExam || !u.targetExam.includes(selectedCategory)) return false;
      }
      if (!q) return true;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) ||
        (u.phone && u.phone.includes(q)) ||
        (u.targetExam && u.targetExam.toLowerCase().includes(q)) ||
        (u.institute && u.institute.toLowerCase().includes(q));
    });
    return [...list].sort((a, b) => {
      const av = (a[sortKey] || "") as string;
      const bv = (b[sortKey] || "") as string;
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [users, search, filterRole, selectedCategory, statusFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const activeCount = users.filter(u => u.status === "ACTIVE").length;
  const newToday = users.filter(u => new Date(u.createdAt).toDateString() === new Date().toDateString()).length;

  if (loading) return <div style={{ background: "#10263A", borderRadius: 16, padding: 24, color: "#fff" }}>Loading users...</div>;

  const th = (label: string, key?: SortKey) => (
    <th onClick={() => key && toggleSort(key)} style={{ padding: "12px", color: "#94a3b8", fontSize: 12, textTransform: "uppercase", cursor: key ? "pointer" : "default", whiteSpace: "nowrap" }}>
      {label} {key && (sortKey === key ? (sortDir === "asc" ? "↑" : "↓") : "↕")}
    </th>
  );

  return (
    <div style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)", borderRadius: 16, padding: 20, color: "#fff" }}>
      {/* STATS - Best tables show summary first */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
        {[
          { label: "Total Users", value: users.length, color: "#fff" },
          { label: "Active", value: activeCount, color: "#4ade80" },
          { label: "New Today", value: newToday, color: "#2dd4bf" },
          { label: "Showing", value: `${pageRows.length} / ${filtered.length}`, color: "#fbbf24" },
        ].map(s => (
          <div key={s.label} style={{ background: "#0B1220", border: "1px solid #334155", borderRadius: 12, padding: "10px 16px", minWidth: 120 }}>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>{s.label}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* CONTROLS */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
        <input
          placeholder="🔍 Search name, email, phone, institute..."
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 220, padding: "10px 14px", borderRadius: 12, background: "#0B1220", border: "1px solid #334155", color: "#fff", fontSize: 14, outline: "none" }}
        />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} style={{ padding: "10px 12px", borderRadius: 12, background: "#0B1220", border: "1px solid #334155", color: "#fff", fontSize: 13 }}>
          <option value="ALL">All Status</option><option value="ACTIVE">✅ Active</option><option value="PENDING">⏳ Pending</option><option value="DEACTIVATED">🚫 Deactivated</option>
        </select>
        <select value={filterRole} onChange={e => { setFilterRole(e.target.value as any); setSelectedCategory("All Students"); }} style={{ padding: "10px 12px", borderRadius: 12, background: "#0B1220", border: "1px solid #334155", color: "#fff", fontSize: 13 }}>
          <option value="STUDENT">Students</option><option value="TEACHER">Teachers</option><option value="ALL">All Users</option>
        </select>
        <select value={downloadCategory} onChange={e => setDownloadCategory(e.target.value)} style={{ padding: "10px 12px", borderRadius: 12, background: "#0B1220", border: "1px solid #334155", color: "#fff", fontSize: 13 }}>
          <option value="All">CSV: All</option>{CATEGORIES.filter(c => c !== "All Students").map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <a href={`${process.env.NEXT_PUBLIC_API_URL || "/api"}/users/download?targetExam=${encodeURIComponent(downloadCategory)}`} download style={{ background: "#2dd4bf", color: "#0B1220", fontSize: 13, padding: "10px 14px", borderRadius: 12, fontWeight: 700, textDecoration: "none" }}>⬇ CSV</a>
      </div>

      {/* CATEGORY PILLS */}
      {(filterRole === "STUDENT" || filterRole === "ALL") && (
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 12, whiteSpace: "nowrap" }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)} style={{ padding: "6px 14px", fontSize: 12, fontWeight: 600, borderRadius: 20, border: selectedCategory === cat ? "1px solid #2dd4bf" : "1px solid #334155", cursor: "pointer", background: selectedCategory === cat ? "#2dd4bf" : "#0B1220", color: selectedCategory === cat ? "#0B1220" : "#94a3b8" }}>{cat}</button>
          ))}
        </div>
      )}

      {error && <div className="mb-4"><Notice tone="bad">{error}</Notice></div>}
      {notice && <div className="mb-4"><Notice tone="good">{notice}</Notice></div>}

      {/* TABLE */}
      <div style={{ overflowX: "auto", border: "1px solid #1e293b", borderRadius: 12 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, minWidth: 900 }}>
          <thead>
            <tr style={{ background: "#0B1220", textAlign: "left" }}>
              {th("Student", "name")}
              {th("Phone 📞 Admin Only")}
              {th("Target Exam", "targetExam")}
              {th("Status", "status")}
              {th("Joined", "createdAt")}
              <th style={{ padding: 12, color: "#94a3b8", fontSize: 12, textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: 28, color: "#94a3b8" }}>No users found. Try clearing search / filter.</td></tr>
            ) : pageRows.map(u => (
              <tr key={`${u.role}-${u.id}`} style={{ borderTop: "1px solid #1e293b" }}>
                <td style={{ padding: 12 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#2dd4bf", color: "#0B1220", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 14, flexShrink: 0 }}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: "#fff" }}>{u.name} <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 400 }}>{u.role === "STUDENT" ? "👨🎓" : u.role === "TEACHER" ? "👨🏫" : "👑"}</span></div>
                      <div style={{ fontSize: 12, color: "#94a3b8" }}>{u.email}</div>
                      {u.institute && <div style={{ fontSize: 11, color: "#64748b" }}>{u.institute}</div>}
                    </div>
                  </div>
                </td>
                <td style={{ padding: 12 }}>
                  {u.phone ? (
                    <div style={{ display: "flex", gap: 6, alignItems: "center", whiteSpace: "nowrap" }}>
                      <a href={`tel:${u.phone}`} style={{ color: "#2dd4bf", fontWeight: 700, textDecoration: "none" }}>{u.phone}</a>
                      <button onClick={() => copyPhone(u)} title="Copy number" style={{ background: "#0B1220", border: "1px solid #334155", color: "#fff", borderRadius: 8, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>
                        {copiedId === u.id ? "✅ Copied" : "📋 Copy"}
                      </button>
                      <a href={`https://wa.me/88${u.phone.replace(/^0/, "")}`} target="_blank" rel="noreferrer" title="WhatsApp" style={{ background: "rgba(34,197,94,.15)", border: "1px solid rgba(34,197,94,.4)", color: "#4ade80", borderRadius: 8, padding: "4px 8px", textDecoration: "none", fontSize: 12 }}>WhatsApp</a>
                    </div>
                  ) : <span style={{ color: "#64748b" }}>— No phone —</span>}
                </td>
                <td style={{ padding: 12 }}>
                  {u.targetExam ? <span style={{ fontSize: 12, fontWeight: 600, color: "#2dd4bf", background: "rgba(45,212,191,.12)", padding: "4px 8px", borderRadius: 999 }}>{u.targetExam}</span> : <span style={{ fontSize: 12, color: "#fbbf24" }}>⚠ No target</span>}
                </td>
                <td style={{ padding: 12 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: u.status === "ACTIVE" ? "rgba(34,197,94,.15)" : u.status === "PENDING" ? "rgba(251,191,36,.15)" : "rgba(239,68,68,.15)", color: u.status === "ACTIVE" ? "#4ade80" : u.status === "PENDING" ? "#fbbf24" : "#f87171" }}>
                    {u.status === "ACTIVE" ? "● ACTIVE" : u.status === "PENDING" ? "● PENDING" : "● OFF"}
                  </span>
                </td>
                <td style={{ padding: 12, color: "#cbd5e1", whiteSpace: "nowrap" }}>
                  {new Date(u.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                  <div style={{ fontSize: 11, color: "#64748b" }}>{new Date(u.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</div>
                </td>
                <td style={{ padding: 12, textAlign: "right" }}>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                    {u.status === "PENDING" && <button onClick={() => updateStatus(u.id, u.role, "ACTIVE")} disabled={busyId === u.id} style={{ padding: "6px 10px", borderRadius: 999, background: "#2dd4bf", color: "#0B1220", fontWeight: 700, border: "none", cursor: "pointer", fontSize: 12 }}>Approve</button>}
                    {u.status === "ACTIVE" && u.role !== "ADMIN" && <button onClick={() => updateStatus(u.id, u.role, "DEACTIVATED")} disabled={busyId === u.id} style={{ padding: "6px 10px", borderRadius: 999, background: "transparent", color: "#fff", border: "1px solid #475569", cursor: "pointer", fontSize: 12 }}>Deactivate</button>}
                    {u.status === "DEACTIVATED" && <button onClick={() => updateStatus(u.id, u.role, "ACTIVE")} disabled={busyId === u.id} style={{ padding: "6px 10px", borderRadius: 999, background: "#2dd4bf", color: "#0B1220", fontWeight: 700, border: "none", cursor: "pointer", fontSize: 12 }}>Activate</button>}
                    {u.role !== "ADMIN" && <button onClick={() => deleteUser(u.id, u.role)} disabled={busyId === u.id} style={{ padding: "6px 10px", borderRadius: 999, background: "rgba(239,68,68,.15)", color: "#f87171", border: "1px solid rgba(239,68,68,.4)", cursor: "pointer", fontSize: 12 }}>Delete</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION - Best tables never show 500 rows */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14, flexWrap: "wrap", gap: 10 }}>
        <span style={{ fontSize: 13, color: "#94a3b8" }}>Page {safePage} of {totalPages} • {filtered.length} students</span>
        <div style={{ display: "flex", gap: 6 }}>
          <button disabled={safePage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} style={{ padding: "8px 14px", borderRadius: 999, background: "#0B1220", color: "#fff", border: "1px solid #334155", cursor: "pointer", opacity: safePage <= 1 ? 0.4 : 1 }}>← Prev</button>
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const n = Math.max(1, Math.min(totalPages - 4, safePage - 2)) + i;
            if (n > totalPages) return null;
            return <button key={n} onClick={() => setPage(n)} style={{ padding: "8px 12px", borderRadius: 999, background: n === safePage ? "#2dd4bf" : "#0B1220", color: n === safePage ? "#0B1220" : "#fff", border: "1px solid #334155", cursor: "pointer", fontWeight: 700 }}>{n}</button>;
          })}
          <button disabled={safePage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} style={{ padding: "8px 14px", borderRadius: 999, background: "#0B1220", color: "#fff", border: "1px solid #334155", cursor: "pointer", opacity: safePage >= totalPages ? 0.4 : 1 }}>Next →</button>
        </div>
      </div>
      <p style={{ fontSize: 12, color: "#64748b", marginTop: 12 }}>🔒 Phone numbers visible to Admin only. Students / Teachers cannot see this page.</p>
    </div>
  );
}