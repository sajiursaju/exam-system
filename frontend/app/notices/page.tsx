"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

type Notice = { id: number; title: string; content: string; isPinned: boolean; createdAt: string };

const FALLBACK: Notice[] = [
  { id: 1, title: "Welcome to Mr Exam Mentor - New exams added weekly", content: "New BCS, Bank Job, SSC, HSC exams are added every week. Check your category and start practicing from Student Dashboard.", isPinned: true, createdAt: new Date().toISOString() },
  { id: 2, title: "Book Store is live - FREE PDF + Physical books available", content: "You can now buy FREE PDF books and Physical books from Book Store. Go to Books page, add to cart and order with bKash / Nagad / Cash.", isPinned: false, createdAt: new Date().toISOString() },
  { id: 3, title: "Check your results from Student Dashboard after exam", content: "After finishing any exam, go to Student Dashboard > My Results to see your score, correct / wrong answers and rank.", isPinned: false, createdAt: new Date().toISOString() },
  { id: 4, title: "Test Your Base - 1 FREE exam per category", content: "Click Test Your Base - FREE Exam button in Hero, select 1 category, signup and get 1 FREE exam for that category. No payment needed.", isPinned: false, createdAt: new Date().toISOString() },
];

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>(FALLBACK);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<number | null>(1);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pinned" | "latest">("all");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        let list: any[] = [];
        try {
          const d: any = await api("/notices/public");
          list = Array.isArray(d) ? d : (d.notices || d.data || []);
        } catch {
          try {
            const d: any = await api("/notices");
            list = Array.isArray(d) ? d : (d.notices || d.data || []);
          } catch { list = []; }
        }
        if (!cancelled && Array.isArray(list) && list.length > 0) {
          const mapped = list.map((n: any) => ({
            id: n.id, title: n.title || "Notice", content: n.content || n.body || "No details for this notice.",
            isPinned: !!(n.isPinned ?? n.is_pinned ?? n.pinned),
            createdAt: n.createdAt || n.created_at || new Date().toISOString(),
          }));
          mapped.sort((a: Notice, b: Notice) => {
            if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          });
          setNotices(mapped);
          setOpenId(mapped[0]?.id ?? null);
        }
      } finally { if (!cancelled) setLoading(false); }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  function timeAgo(s: string) {
    const diff = Date.now() - new Date(s).getTime();
    if (isNaN(diff) || diff < 0) return "Recently";
    const d = Math.floor(diff / 86400000);
    if (d === 0) return "Today";
    if (d === 1) return "Yesterday";
    if (d < 30) return `${d} days ago`;
    return new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  const filtered = notices.filter((n) => {
    if (filter === "pinned" && !n.isPinned) return false;
    if (filter === "latest" && n.isPinned) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!n.title.toLowerCase().includes(q) && !n.content.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#0B1220] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">

        {/* HEADER - MAIN SITE COMBINED */}
        <Link href="/" className="text-xs font-bold text-teal-300">← Back to Home</Link>
        <div className="mt-3 rounded-2xl border border-teal-500/25 bg-[#10263A] p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/15 text-2xl ring-1 ring-teal-400/40">📢</div>
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-white">Notice Board <span className="rounded-full bg-[#2dd4bf] px-2 py-0.5 text- font-black text-[#0B1220]">LIVE</span></h1>
              <p className="text-xs text-slate-400">All notices serial wise • Click any notice to see details</p>
            </div>
            <span className="ml-auto rounded-full border border-teal-400/30 bg-teal-500/10 px-3 py-1.5 text-xs font-bold text-teal-200">Total: {filtered.length} Notices</span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Search notice..." className="min-w- flex-1 rounded-full border border-white/10 bg-[#0B1220] px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-teal-400" />
            {(["all", "pinned", "latest"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-2.5 text-xs font-bold capitalize ${filter === f ? "bg-[#2dd4bf] text-[#0B1220]" : "border border-white/10 text-slate-300"}`}>
                {f === "all" ? "All" : f === "pinned" ? "📌 Pinned" : "🕒 Latest"}
              </button>
            ))}
          </div>
        </div>

        {/* SERIAL LIST - HIGHLIGHTED + MAIN SITE COMBINED */}
        <div className="mt-6 flex flex-col gap-3">
          {loading ? (
            [1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />)
          ) : filtered.length === 0 ? (
            <p className="rounded-xl bg-[#10263A] p-6 text-center text-sm text-slate-400">No notices found.</p>
          ) : (
            filtered.map((n, idx) => {
              const open = openId === n.id;
              return (
                <div key={n.id} className={`overflow-hidden rounded-2xl border transition-all ${open ? "border-[#2dd4bf] bg-[#143349] shadow-[0_0_30px_rgba(45,212,191,0.18)]" : n.isPinned ? "border-amber-400/40 bg-[#10263A]" : "border-white/10 bg-[#10263A] hover:border-teal-400/40"}`}>
                  <button onClick={() => setOpenId(open ? null : n.id)} className="flex w-full items-center gap-3 px-4 py-4 text-left sm:px-5">
                    {/* SERIAL - HIGHLIGHTED */}
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black ${open ? "bg-[#2dd4bf] text-[#0B1220]" : n.isPinned ? "bg-amber-400 text-black" : "bg-white/10 text-teal-200"}`}>{idx + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold leading-snug text-white sm:text-base">{n.title}</span>
                        {n.isPinned && <span className="rounded-full bg-amber-400 px-2 py-0.5 text- font-black text-black">📌 PINNED</span>}
                        {open && <span className="rounded-full bg-[#2dd4bf] px-2 py-0.5 text- font-black text-[#0B1220]">OPEN</span>}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">🕒 {timeAgo(n.createdAt)}</span>
                    </span>
                    <span className={`shrink-0 text-base text-teal-300 transition-transform ${open ? "rotate-180" : ""}`}>▼</span>
                  </button>

                  {open && (
                    <div className="border-t border-teal-400/20 bg-[#0B1220]/40 px-5 py-4 pl- sm:pl-">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">{n.content}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Link href="/online-exams" className="rounded-full bg-[#2dd4bf] px-4 py-2 text-xs font-black text-[#0B1220]">Go to Exams →</Link>
                        <Link href="/books" className="rounded-full border border-teal-400/40 px-4 py-2 text-xs font-bold text-teal-200">Go to Books →</Link>
                        <button onClick={() => setOpenId(null)} className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-slate-300">Close ▲</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">Mentor Mainul • Notice Board • Total {notices.length} notices</p>
      </div>
    </div>
  );
}