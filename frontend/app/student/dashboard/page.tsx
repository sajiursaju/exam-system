"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { errMsg, fmtDateTime } from "@/lib/format";
import { useUser } from "@/components/Shell";
import { Loading, Notice } from "@/components/ui";
import { useLang } from "@/lib/language-context";

type Exam = {
  id: number; title: string; targetExam: string | null;
  durationMinutes: number; totalMarks: number; passingMarks: number;
  startTime: string; endTime: string;
  state: "UPCOMING" | "ONGOING" | "COMPLETED";
  _count: { questions: number };
  attempts?: { id: number; status: string; totalScore: number }[];
};

type Ranking = {
  exam: { id: number; title: string; targetExam: string | null; totalMarks: number; state: string };
  highest: { name: string; score: number } | null;
  myRank: number | null; myScore: number | null; totalParticipants: number;
  rows: { rank: number; name: string; isMe: boolean; score: number | null }[];
};

export default function StudentDashboard() {
  const me = useUser();
  const router = useRouter();
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);
  const [exams, setExams] = useState<Exam[]>([]);
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [startingId, setStartingId] = useState<number | null>(null);
  const [bookCount, setBookCount] = useState(0);
  const [paidBookCount, setPaidBookCount] = useState(0);
  const [freeBookCount, setFreeBookCount] = useState(0);

  useEffect(() => {
    api<{ exams: Exam[] }>("/exams")
      .then((d) => setExams(d.exams))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const targets = exams.filter((e) => e.state !== "UPCOMING").slice(0, 3);
    if (targets.length === 0) { setRankings([]); return; }
    let alive = true;
    async function load() {
      const list = await Promise.all(
        targets.map((e) => api<Ranking>(`/attempts/exam/${e.id}/ranking`).catch(() => null))
      );
      if (alive) setRankings(list.filter(Boolean) as Ranking[]);
    }
    load();
    const t = setInterval(load, 10000);
    return () => { alive = false; clearInterval(t); };
  }, [exams]);

  useEffect(() => {
    api<any>("/book-orders/my")
      .then((d) => {
        const list = d.orders || d.data || [];
        if (!Array.isArray(list)) { setBookCount(0); setPaidBookCount(0); setFreeBookCount(0); return; }
        let count = 0, paid = 0, free = 0;
        for (const o of list) {
          if (o.status !== "PAID") continue;
          for (const it of o.items || []) {
            if (it.type === "PDF") {
              count++;
              if (it.book && it.book.system === "FREE") free++; else paid++;
            }
          }
        }
        setBookCount(count); setPaidBookCount(paid); setFreeBookCount(free);
      })
      .catch(() => { setBookCount(0); setPaidBookCount(0); setFreeBookCount(0); });
  }, []);

  async function handleStart(examId: number) {
    setStartingId(examId); setError("");
    try {
      const payload = await api<{ attempt: { id: number } }>("/attempts/start", {
        method: "POST", body: { examId },
      });
      router.push(`/student/attempt/${payload.attempt.id}`);
    } catch (err: any) {
      if (err.data?.attemptId) router.push(`/student/attempt/${err.data.attemptId}`);
      else { setError(errMsg(err)); setStartingId(null); }
    }
  }

  if (loading) return <Loading />;
  const filteredExams = exams;
  const attempted = exams.filter((e) => e.attempts && e.attempts.length > 0).length;
  const passed = exams.filter(
    (e) => e.attempts?.[0]?.status === "GRADED" && e.attempts[0].totalScore >= e.passingMarks
  ).length;
  const medal = (rank: number) =>
    rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `${rank}`;

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "24px 16px 32px", background: "#0B1220", overflowX: "hidden", boxSizing: "border-box" }}>
    <div className="space-y-7 pb-8" style={{ maxWidth: 1100, margin: "0 auto", minWidth: 0 }}>

      <section className="relative overflow-hidden rounded-3xl p-5 shadow-lg sm:p-8" style={{ background: "linear-gradient(135deg, #0B1220 0%, #10263A 50%, #0d5c5c 100%)", border: "1px solid rgba(125,211,192,.25)" }}>
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-300/10 px-3 py-1.5 text-xs font-bold text-teal-200">
              <span className="h-2 w-2 rounded-full bg-[#2dd4bf]" />
              {L("শিক্ষার্থী ড্যাশবোর্ড", "STUDENT DASHBOARD")}
            </div>
            <p className="text-sm font-medium text-slate-300">{L("আবার স্বাগতম,", "Welcome back,")}</p>
            <h1 className="mt-1 break-words text-2xl font-black tracking-tight text-white sm:text-3xl">{me.name}</h1>
            <p className="mt-3 break-all text-sm text-slate-300">{me.email}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-200">🏫 {me.institute || L("প্রতিষ্ঠান নেই", "No institute")}</span>
              <span className="rounded-lg border border-teal-300/20 bg-teal-300/10 px-3 py-1.5 text-xs font-semibold text-teal-200">🎯 {L("টার্গেট", "Target")}: {me.targetExam || L("সেট করা নেই", "Not set")}</span>
            </div>
          </div>
          <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto lg:justify-end">
            <Link href="/payment" className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-extrabold text-white sm:flex-none">💳 {L("পেমেন্ট", "Payment")}</Link>
            <Link href="/student/profile" className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2dd4bf] px-5 py-3 text-sm font-extrabold text-[#0B1220] sm:flex-none">✏ {L("প্রোফাইল এডিট", "Edit Profile")}</Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl p-5" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B1220] text-3xl">📋</div>
          <div className="min-w-0"><p className="text-sm font-semibold text-slate-300">{L("দেওয়া পরীক্ষা", "Exams Attempted")}</p><p className="mt-1 text-3xl font-black text-white">{attempted}</p><p className="mt-1 text-xs text-slate-400">{L("আপনার সম্পন্ন বা চলমান পরীক্ষা", "Your completed or ongoing attempts")}</p></div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl p-5" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B1220] text-3xl">✅</div>
          <div className="min-w-0"><p className="text-sm font-semibold text-slate-300">{L("পাস করা পরীক্ষা", "Exams Passed")}</p><p className="mt-1 text-3xl font-black text-emerald-400">{passed}</p><p className="mt-1 text-xs text-slate-400">{L("সফলভাবে পাস নম্বর পেয়েছেন", "Successfully achieved passing marks")}</p></div>
        </div>
        <Link href="/student/my-books" className="flex items-center gap-4 rounded-2xl p-5 sm:col-span-2 lg:col-span-1" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B1220] text-3xl">📚</div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-300">{L("আমার বই", "My Books")}</p>
            <p className="mt-1 text-3xl font-black text-white">{bookCount}</p>
            <p className="mt-1 text-xs text-slate-400">
              {bookCount > 0
                ? `${paidBookCount} ${L("পেইড ডাউনলোড", "Paid Download")} • ${freeBookCount} ${L("ফ্রি ডাউনলোড", "Free Download")} →`
                : `${L("এখনো বই নেই", "No books yet")} - ${L("বইয়ের দোকান দেখুন", "browse Book Shop")} →`}
            </p>
          </div>
        </Link>
      </section>

      {rankings.map((r) => {
        const top = r.rows.slice(0, 10);
        const myRow = r.rows.find((x) => x.isMe);
        const showMineSeparately = myRow && !top.some((x) => x.isMe);
        return (
          <section key={r.exam.id} className="overflow-hidden rounded-3xl" style={{ background: "#10263A", border: "1px solid rgba(251,191,36,.35)" }}>
            <div className="p-5 sm:p-6" style={{ background: "linear-gradient(135deg, #10263A 0%, #3a2f10 60%, #10263A 100%)" }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                    {r.exam.state === "ONGOING" ? `● ${L("লাইভ র্যাংকিং", "LIVE Ranking")}` : L("ফাইনাল র্যাংকিং", "Final Ranking")}
                    {r.exam.targetExam ? ` • ${r.exam.targetExam}` : ""}
                  </p>
                  <h2 className="mt-1 break-words text-xl font-black text-white">🏆 {r.exam.title}</h2>
                  <p className="mt-1 text-xs text-slate-300">
                    {r.totalParticipants} {L("জন পরীক্ষা দিয়েছে", "students attended")}
                    {r.myRank ? ` • ${L("তোমার র্যাংক", "Your rank")}: ${r.myRank}` : ""}
                  </p>
                </div>
                {r.highest && (
                  <div className="w-full rounded-2xl px-5 py-3 text-center sm:w-auto sm:min-w-" style={{ background: "rgba(251,191,36,.15)", border: "1px solid rgba(251,191,36,.5)" }}>
                    <p className="text- font-bold uppercase tracking-widest text-amber-300">
                      {L("এখন পর্যন্ত সর্বোচ্চ", "Highest so far")}
                    </p>
                    <p className="mt-1 break-words text-base font-black text-white">{r.highest.name}</p>
                    <p className="text-2xl font-black text-amber-300">
                      {r.highest.score}<span className="text-sm text-slate-300">/{r.exam.totalMarks}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {r.rows.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-slate-400">
                {L("এখনো কেউ সাবমিট করেনি, প্রথম হওয়ার সুযোগ তোমার!", "No one has submitted yet, be the first!")}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wider text-slate-400" style={{ borderBottom: "1px solid #1e293b" }}>
                      <th className="px-3 py-3 sm:px-5">{L("র্যাংক", "Rank")}</th>
                      <th className="px-3 py-3 sm:px-5">{L("শিক্ষার্থী", "Student")}</th>
                      <th className="px-3 py-3 text-right sm:px-5">{L("নম্বর", "Marks")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {top.map((row, i) => (
                      <tr key={i} style={row.isMe
                        ? { background: "rgba(45,212,191,.15)", borderBottom: "1px solid rgba(45,212,191,.35)" }
                        : { borderBottom: "1px solid #16283d" }}>
                        <td className="px-3 py-3 text-lg font-black text-white sm:px-5">{medal(row.rank)}</td>
                        <td className="break-words px-3 py-3 font-bold text-white sm:px-5">
                          {row.name}
                          {row.isMe && (
                            <span className="ml-2 inline-block rounded-full bg-[#2dd4bf] px-2 py-0.5 text- font-black text-[#0B1220]">
                              {L("তুমি", "YOU")}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-black text-white sm:px-5">
                          {row.score !== null
                            ? <>{row.score}<span className="text-xs text-slate-400">/{r.exam.totalMarks}</span></>
                            : <span className="text-slate-500">•••</span>}
                        </td>
                      </tr>
                    ))}
                    {showMineSeparately && myRow && (
                      <tr style={{ background: "rgba(45,212,191,.15)" }}>
                        <td className="px-3 py-3 text-lg font-black text-white sm:px-5">{myRow.rank}</td>
                        <td className="break-words px-3 py-3 font-bold text-white sm:px-5">
                          {myRow.name}
                          <span className="ml-2 inline-block rounded-full bg-[#2dd4bf] px-2 py-0.5 text- font-black text-[#0B1220]">
                            {L("তুমি", "YOU")}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-black text-white sm:px-5">
                          {myRow.score}<span className="text-xs text-slate-400">/{r.exam.totalMarks}</span>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}

      <section className="grid grid-cols-2 gap-3">
        <Link href="/student/all-exams" className="rounded-2xl p-4" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
          <p className="text-2xl">📊</p><p className="mt-2 font-extrabold text-white">{L("সব পরীক্ষা", "All Exams")}</p><p className="text-xs text-slate-400">{L("টেবিলে সব পরীক্ষা দেখুন", "View all exams in table")}</p>
        </Link>
        <Link href="/books" className="rounded-2xl p-4" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
          <p className="text-2xl">🛒</p><p className="mt-2 font-extrabold text-white">{L("বইয়ের দোকান", "Book Shop")}</p><p className="text-xs text-slate-400">{L("ফ্রি / পেইড PDF বই কিনুন", "Buy FREE / PAID PDF books")}</p>
        </Link>
      </section>

      {error && <Notice tone="bad">{error}</Notice>}

      <section>
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2dd4bf]">{L("আপনার জ্ঞান যাচাই করুন", "Test Your Knowledge")}</span>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-white">{L("উপলব্ধ পরীক্ষা", "Available Exams")}</h2>
            <p className="mt-1 text-sm text-slate-400">{L("যেকোনো ক্যাটাগরি চেষ্টা করুন - বিসিএস, নার্সিং, ব্যাংক, ইংরেজি, ভর্তি - সব পরীক্ষা এখানে।", "Try any category - BCS, Nursing, Bank, English, Admission - all exams are here.")}</p>
          </div>
          <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-200" style={{ background: "#10263A", border: "1px solid #334155" }}>
            <span className="h-2 w-2 rounded-full bg-[#2dd4bf]" />
            {filteredExams.length} {L("টি পরীক্ষা উপলব্ধ", "Exams Available")}
          </div>
        </div>

        {filteredExams.length === 0 ? (
          <div className="rounded-2xl px-5 py-16 text-center" style={{ background: "#10263A", border: "1px dashed #475569" }}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B1220] text-3xl">📚</div>
            <h3 className="mt-4 text-lg font-extrabold text-white">{L("কোনো পরীক্ষা পাওয়া যায়নি", "No Exams Found")}</h3>
            <p className="mt-2 text-sm text-slate-400">{L("এখনো কোনো পরীক্ষা উপলব্ধ নেই।", "No exams available yet.")}</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredExams.map((e) => (
              <div key={e.id} className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-5 sm:p-6" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#0d5c5c] to-[#2dd4bf]" />
                <div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0B1220] text-2xl">📝</div>
                      <div className="min-w-0">
                        <h3 className="break-words text-base font-extrabold leading-snug text-white sm:text-lg">{e.title}</h3>
                        <p className="mt-1 text-xs font-medium text-slate-400">{e.targetExam || L("ক্যাটাগরি নেই", "No category")}</p>
                      </div>
                    </div>
                    <span className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide ${e.state === "ONGOING" ? "bg-emerald-500/20 text-emerald-300" : e.state === "UPCOMING" ? "bg-amber-500/20 text-amber-300" : "bg-slate-500/20 text-slate-300"}`}>
                      {e.state === "ONGOING" ? `● ${L("এখন খোলা", "Open Now")}` : e.state === "UPCOMING" ? L("আসন্ন", "Upcoming") : L("সম্পন্ন", "Completed")}
                    </span>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-xl p-3" style={{ background: "#0B1220", border: "1px solid #1e293b" }}>
                      <div className="text-xs text-slate-400">⏱ {L("সময়", "Duration")}</div>
                      <p className="mt-1 text-sm font-extrabold text-white">{e.durationMinutes} {L("মিনিট", "min")}</p>
                    </div>
                    <div className="rounded-xl p-3" style={{ background: "#0B1220", border: "1px solid #1e293b" }}>
                      <div className="text-xs text-slate-400">🎯 {L("মোট নম্বর", "Total Marks")}</div>
                      <p className="mt-1 text-sm font-extrabold text-white">{e.totalMarks}<span className="ml-1 text-xs font-medium text-slate-400">({L("পাস", "Pass")}: {e.passingMarks})</span></p>
                    </div>
                    <div className="col-span-2 rounded-xl p-3" style={{ background: "#0B1220", border: "1px solid #1e293b" }}>
                      <div className="text-xs text-slate-400">❓ {L("মোট প্রশ্ন", "Total Questions")}</div>
                      <p className="mt-1 text-sm font-extrabold text-white">{e._count?.questions || 0} {L("টি প্রশ্ন", "Questions")}</p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-xl p-3" style={{ background: "rgba(45,212,191,.08)", border: "1px solid rgba(45,212,191,.25)" }}>
                    <div className="mb-2 text-xs font-bold text-[#2dd4bf]">📅 {L("পরীক্ষার সময়সূচী", "EXAM SCHEDULE")}</div>
                    <div className="space-y-1 break-words text-xs text-slate-300">
                      <p><span className="font-semibold text-white">{L("শুরু", "Starts")}:</span> {fmtDateTime(e.startTime)}</p>
                      <p><span className="font-semibold text-white">{L("শেষ", "Ends")}:</span> {fmtDateTime(e.endTime)}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-5 pt-4" style={{ borderTop: "1px solid #1e293b" }}>
                  {e._count?.questions === 0 ? (
                    <div className="rounded-xl px-4 py-3 text-center text-xs font-bold text-amber-300" style={{ background: "rgba(251,191,36,.12)", border: "1px solid rgba(251,191,36,.4)" }}>⚠ {L("এই পরীক্ষায় এখনো প্রশ্ন নেই", "This exam has no questions yet")}</div>
                  ) : e.attempts && e.attempts.length > 0 ? (
                    <button onClick={() => { const attempt = e.attempts![0]; if (attempt.status === "IN_PROGRESS") { router.push(`/student/attempt/${attempt.id}`); } else { router.push(`/student/results/${attempt.id}`); } }} className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold text-[#2dd4bf]" style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)" }}>
                      {e.attempts[0].status === "IN_PROGRESS" ? <>{`▶ ${L("পরীক্ষা চালিয়ে যান", "Resume Exam")}`}</> : <>{`📊 ${L("ফলাফল দেখুন", "View Results")}`}</>} <span className="ml-1">→</span>
                    </button>
                  ) : (
                    <button onClick={() => handleStart(e.id)} disabled={e.state !== "ONGOING" || startingId === e.id} className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold ${e.state === "ONGOING" ? "bg-[#2dd4bf] text-[#0B1220]" : "cursor-not-allowed bg-slate-800 text-slate-400"}`}>
                      {startingId === e.id ? <>{L("শুরু হচ্ছে...", "Starting...")}</> : e.state === "ONGOING" ? <>{L("পরীক্ষা শুরু করুন", "Start Exam")} <span>→</span></> : L("এখনো পাওয়া যাচ্ছে না", "Not Available Yet")}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
    </div>
  );
}