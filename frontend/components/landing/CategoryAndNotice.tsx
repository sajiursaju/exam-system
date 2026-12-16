"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

const categories = [
  { label: "SSC (9-10)", slug: "class-9-10", icon: "📗", sub: "SSC • Science • Arts" },
  { label: "HSC (11-12)", slug: "hsc-11-12", icon: "📘", sub: "HSC • Science • Arts" },
  { label: "English", slug: "english", icon: "🔤", sub: "Grammar • Vocabulary" },
  { label: "Admission", slug: "admission", icon: "🎓", sub: "University • Medical" },
  { label: "Nursing", slug: "nursing", icon: "🏥", sub: "Nursing • Midwifery" },
  { label: "Primary Teacher", slug: "primary-teacher", icon: "🏫", sub: "Primary • NTRCA" },
  { label: "BCS", slug: "bcs", icon: "🏛", sub: "Preliminary • Written" },
  { label: "Bank Job", slug: "bank-job", icon: "🏦", sub: "Bank • Govt Job" },
  { label: "Niyogon", slug: "niyogon", icon: "📋", sub: "Govt • Circular" },
  { label: "All Job Preparation", slug: "all-job-prep", icon: "💼", sub: "All Job Preparation" },
  { label: "Marine Engineering", slug: "marine-engineering", icon: "🚢", sub: "Marine • Engineering" },
  { label: "AI & Software Development", slug: "ai-software-development", icon: "🤖", sub: "AI • Coding • Software" },
  { label: "Other / General", slug: "other-general", icon: "📦", sub: "General • Others" },
];

type Notice = { id: number; title: string; content: string; blinkWord: string; isPinned: boolean; createdAt: string };

const FALLBACK_NOTICES: Notice[] = [
  { id: 1, title: "Welcome to Mr Exam Mentor - New exams added weekly", content: "", blinkWord: "NEW", isPinned: true, createdAt: new Date().toISOString() },
  { id: 2, title: "Book Store is live - FREE PDF + Physical books available", content: "", blinkWord: "NEW", isPinned: false, createdAt: new Date().toISOString() },
  { id: 3, title: "Check your results from Student Dashboard after exam", content: "", blinkWord: "", isPinned: false, createdAt: new Date().toISOString() },
];

export default function CategoryAndNotice() {
  const [notices, setNotices] = useState<Notice[]>(FALLBACK_NOTICES);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const PER_PAGE = 6;
  const totalPages = Math.max(1, Math.ceil(notices.length / PER_PAGE));
  const pageNotices = notices.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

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
          setNotices(list.map((n: any) => ({
            id: n.id, title: n.title || "Notice", content: n.content || n.body || "",
            // Blink Word - from blinkWord OR category (admin saves in both)
            blinkWord: n.blinkWord || (n.category && n.category !== "GENERAL" ? n.category : "") || "",
            isPinned: !!(n.isPinned ?? n.is_pinned ?? n.pinned),
            createdAt: n.createdAt || n.created_at || new Date().toISOString(),
          })));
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
    return `${d} days ago`;
  }

  return (
    <>
      <style>{`
        @keyframes blinkWord {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.25; transform: scale(0.94); }
        }
        .blink-word { animation: blinkWord 1s infinite; }
      `}</style>
      <section className="w-full bg-[#0B1220] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto w-full max-w-7xl">

          <div className="grid gap-8 lg:grid-cols-3 lg:items-start">

            {/* LEFT - CATEGORIES - 2 COL */}
            <div className="lg:col-span-2">
              <span className="inline-block rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-bold text-teal-300">Explore Categories</span>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">What do you want to prepare for?</h2>
              <p className="mt-2 text-sm text-slate-400">Choose your exam category and start practicing.</p>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {categories.map((c) => (
                  <Link key={c.slug} href={`/tutorials/${c.slug}`} className="group rounded-xl border border-teal-900/60 bg-[#10263A] px-3 py-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-teal-400/60 hover:bg-[#143349] hover:shadow-[0_0_30px_rgba(45,212,191,0.15)]">
                    <div className="text-4xl leading-none transition-transform duration-300 group-hover:scale-110">{c.icon}</div>
                    <p className="mt-2 text-sm font-bold leading-tight text-[#7DD3C0] group-hover:text-teal-200">{c.label}</p>
                    <p className="mt-0.5 text-xs leading-tight text-slate-400">{c.sub}</p>
                  </Link>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-500">Total {categories.length} categories • All categories shown</p>
            </div>

            {/* RIGHT - NOTICE BOARD - 1 COL */}
            <div className="lg:col-span-1 lg:sticky lg:top-24 overflow-hidden rounded-2xl border border-teal-400/50 bg-[#10263A] shadow-[0_0_35px_rgba(45,212,191,0.20)]">
              <div className="flex flex-wrap items-center gap-3 border-b border-teal-400/30 bg-gradient-to-r from-teal-500/25 via-teal-400/10 to-transparent px-5 py-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2dd4bf] text-2xl shadow-lg shadow-teal-500/30">📢</div>
                <div>
                  <p className="flex items-center gap-2 text-lg font-black tracking-wide text-white">NOTICE BOARD <span className="rounded-full bg-[#2dd4bf] px-2 py-0.5 text- font-black text-[#0B1220]">LIVE</span></p>
                  <p className="text-xs text-teal-200/70">Latest announcements</p>
                </div>
              </div>

              <div className="grid gap-3 p-4">
                {loading ? (
                  [1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-white/5" />)
                ) : pageNotices.length === 0 ? (
                  <p className="py-4 text-center text-sm text-slate-400">No notices yet.</p>
                ) : (
                  pageNotices.map((n) => (
                    <div key={n.id} className={`relative overflow-hidden rounded-xl border p-4 ${n.isPinned ? "border-teal-400/70 bg-teal-400/15 shadow-[0_0_20px_rgba(45,212,191,0.15)]" : "border-white/10 bg-white/5"}`}>
                      <span className="absolute left-0 top-0 h-full w-1 bg-[#2dd4bf]" />
                      {n.isPinned && <p className="mb-1 text- font-black uppercase tracking-wider text-teal-300">📌 Pinned Notice</p>}
                      {/* BLINK WORD - FIRST WORD - BLINKS */}
                      <div className="flex flex-wrap items-center gap-2">
                        {n.blinkWord && (
                          <span className="blink-word inline-block rounded-md px-2.5 py-1 text- font-black tracking-wide" style={{ background: "#fbbf24", color: "#0B1220" }}>
                            {n.blinkWord}
                          </span>
                        )}
                        <p className="line-clamp-2 flex-1 text-sm font-bold leading-snug text-white">{n.title}</p>
                      </div>
                      {n.content && <p className="mt-1 line-clamp-2 text-xs text-slate-300">{n.content}</p>}
                      <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">🕒 {timeAgo(n.createdAt)}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-teal-400/20 px-4 py-3">
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3">
                    <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="rounded-full border border-teal-400/40 px-4 py-1.5 text-xs font-bold text-teal-200 disabled:opacity-40">← Prev</button>
                    <span className="text-xs font-bold text-teal-200">{page + 1} / {totalPages}</span>
                    <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="rounded-full border border-teal-400/40 px-4 py-1.5 text-xs font-bold text-teal-200 disabled:opacity-40">Next →</button>
                  </div>
                )}
                <Link href="/notices" className="block rounded-full bg-[#2dd4bf] py-2 text-center text-xs font-black text-[#0B1220] hover:bg-teal-300">View All Notices →</Link>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}