"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { errMsg, fmtDateTime } from "@/lib/format";
import { useUser } from "@/components/Shell";
import { Loading, Notice } from "@/components/ui";

type Exam = {
  id: number;
  title: string;
  targetExam: string | null;
  durationMinutes: number;
  totalMarks: number;
  passingMarks: number;
  startTime: string;
  endTime: string;
  state: "UPCOMING" | "ONGOING" | "COMPLETED";
  _count: { questions: number };
  attempts?: { id: number; status: string; totalScore: number }[];
};

export default function StudentDashboard() {
  const me = useUser();
  const router = useRouter();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [startingId, setStartingId] = useState<number | null>(null);
  const [bookCount, setBookCount] = useState(0);

  useEffect(() => {
    api<{ exams: Exam[] }>("/exams")
      .then((d) => setExams(d.exams))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    api<any>("/book-orders/my")
      .then((d) => {
        const list = d.orders || d.data || [];
        setBookCount(Array.isArray(list) ? list.length : 0);
      })
      .catch(() => setBookCount(0));
  }, []);

  async function handleStart(examId: number) {
    setStartingId(examId);
    setError("");
    try {
      const payload = await api<{ attempt: { id: number } }>("/attempts/start", {
        method: "POST",
        body: { examId },
      });
      router.push(`/student/attempt/${payload.attempt.id}`);
    } catch (err: any) {
      if (err.data?.attemptId) {
        router.push(`/student/attempt/${err.data.attemptId}`);
      } else {
        setError(errMsg(err));
        setStartingId(null);
      }
    }
  }

  if (loading) return <Loading />;
  const filteredExams = exams;
  const attempted = exams.filter((e) => e.attempts && e.attempts.length > 0).length;
  const passed = exams.filter(
    (e) => e.attempts?.[0]?.status === "GRADED" && e.attempts[0].totalScore >= e.passingMarks
  ).length;

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "24px 16px 32px", background: "#0B1220" }}>
    <div className="space-y-7 pb-8" style={{ maxWidth: 1100, margin: "0 auto" }}>

      <section className="relative overflow-hidden rounded-3xl p-6 shadow-lg sm:p-8" style={{ background: "linear-gradient(135deg, #0B1220 0%, #10263A 50%, #0d5c5c 100%)", border: "1px solid rgba(125,211,192,.25)" }}>
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-300/10 px-3 py-1.5 text-xs font-bold text-teal-200">
              <span className="h-2 w-2 rounded-full bg-[#2dd4bf]" />
              STUDENT DASHBOARD
            </div>
            <p className="text-sm font-medium text-slate-300">Welcome back,</p>
            <h1 className="mt-1 break-words text-2xl font-black tracking-tight text-white sm:text-3xl">{me.name}</h1>
            <p className="mt-3 break-all text-sm text-slate-300">{me.email}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-200">🏫 {me.institute || "No institute"}</span>
              <span className="rounded-lg border border-teal-300/20 bg-teal-300/10 px-3 py-1.5 text-xs font-semibold text-teal-200">🎯 Target: {me.targetExam || "Not set"}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <Link href="/payment" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-extrabold text-white">💳 Payment</Link>
            <Link href="/student/profile" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2dd4bf] px-5 py-3 text-sm font-extrabold text-[#0B1220]">✏ Edit Profile</Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl p-5" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B1220] text-3xl">📋</div>
          <div><p className="text-sm font-semibold text-slate-300">Exams Attempted</p><p className="mt-1 text-3xl font-black text-white">{attempted}</p><p className="mt-1 text-xs text-slate-400">Your completed or ongoing attempts</p></div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl p-5" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B1220] text-3xl">✅</div>
          <div><p className="text-sm font-semibold text-slate-300">Exams Passed</p><p className="mt-1 text-3xl font-black text-emerald-400">{passed}</p><p className="mt-1 text-xs text-slate-400">Successfully achieved passing marks</p></div>
        </div>
        <Link href="/my-books" className="flex items-center gap-4 rounded-2xl p-5" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B1220] text-3xl">📚</div>
          <div><p className="text-sm font-semibold text-slate-300">My Books</p><p className="mt-1 text-3xl font-black text-white">{bookCount}</p><p className="mt-1 text-xs text-slate-400">Paid PDFs - tap to download →</p></div>
        </Link>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <Link href="/my-books" className="rounded-2xl bg-[#10263A] p-4 text-white" style={{ border: "1px solid rgba(125,211,192,.25)" }}>
          <p className="text-2xl">📚</p><p className="mt-2 font-extrabold">My Books</p><p className="text-xs text-slate-300">Download your paid PDFs</p>
        </Link>
        <Link href="/books" className="rounded-2xl p-4" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
          <p className="text-2xl">🛒</p><p className="mt-2 font-extrabold text-white">Book Shop</p><p className="text-xs text-slate-400">Buy FREE / PAID PDF books</p>
        </Link>
        <Link href="/payment" className="rounded-2xl p-4" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
          <p className="text-2xl">💳</p><p className="mt-2 font-extrabold text-white">Payment</p><p className="text-xs text-slate-400">Check payment & history</p>
        </Link>
      </section>

      {error && <Notice tone="bad">{error}</Notice>}

      <section>
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#2dd4bf]">Test Your Knowledge</span>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-white">Available Exams</h2>
            <p className="mt-1 text-sm text-slate-400">Try any category - BCS, Nursing, Bank, English, Admission - all exams are here.</p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-200" style={{ background: "#10263A", border: "1px solid #334155" }}>
            <span className="h-2 w-2 rounded-full bg-[#2dd4bf]" />
            {filteredExams.length} Exams Available
          </div>
        </div>

        {filteredExams.length === 0 ? (
          <div className="rounded-2xl px-5 py-16 text-center" style={{ background: "#10263A", border: "1px dashed #475569" }}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B1220] text-3xl">📚</div>
            <h3 className="mt-4 text-lg font-extrabold text-white">No Exams Found</h3>
            <p className="mt-2 text-sm text-slate-400">No exams available yet.</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredExams.map((e) => (
              <div key={e.id} className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-5 sm:p-6" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#0d5c5c] to-[#2dd4bf]" />
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0B1220] text-2xl">📝</div>
                      <div className="min-w-0">
                        <h3 className="break-words text-base font-extrabold leading-snug text-white sm:text-lg">{e.title}</h3>
                        <p className="mt-1 text-xs font-medium text-slate-400">{e.targetExam || "No category"}</p>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide ${e.state === "ONGOING" ? "bg-emerald-500/20 text-emerald-300" : e.state === "UPCOMING" ? "bg-amber-500/20 text-amber-300" : "bg-slate-500/20 text-slate-300"}`}>
                      {e.state === "ONGOING" ? "● Open Now" : e.state}
                    </span>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-xl p-3" style={{ background: "#0B1220", border: "1px solid #1e293b" }}>
                      <div className="text-xs text-slate-400">⏱ Duration</div>
                      <p className="mt-1 text-sm font-extrabold text-white">{e.durationMinutes} min</p>
                    </div>
                    <div className="rounded-xl p-3" style={{ background: "#0B1220", border: "1px solid #1e293b" }}>
                      <div className="text-xs text-slate-400">🎯 Total Marks</div>
                      <p className="mt-1 text-sm font-extrabold text-white">{e.totalMarks}<span className="ml-1 text-xs font-medium text-slate-400">(Pass: {e.passingMarks})</span></p>
                    </div>
                    <div className="col-span-2 rounded-xl p-3" style={{ background: "#0B1220", border: "1px solid #1e293b" }}>
                      <div className="text-xs text-slate-400">❓ Total Questions</div>
                      <p className="mt-1 text-sm font-extrabold text-white">{e._count?.questions || 0} Questions</p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-xl p-3" style={{ background: "rgba(45,212,191,.08)", border: "1px solid rgba(45,212,191,.25)" }}>
                    <div className="mb-2 text-xs font-bold text-[#2dd4bf]">📅 EXAM SCHEDULE</div>
                    <div className="space-y-1 text-xs text-slate-300">
                      <p><span className="font-semibold text-white">Starts:</span> {fmtDateTime(e.startTime)}</p>
                      <p><span className="font-semibold text-white">Ends:</span> {fmtDateTime(e.endTime)}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-5 pt-4" style={{ borderTop: "1px solid #1e293b" }}>
                  {e._count?.questions === 0 ? (
                    <div className="rounded-xl px-4 py-3 text-center text-xs font-bold text-amber-300" style={{ background: "rgba(251,191,36,.12)", border: "1px solid rgba(251,191,36,.4)" }}>⚠ This exam has no questions yet</div>
                  ) : e.attempts && e.attempts.length > 0 ? (
                    <button onClick={() => { const attempt = e.attempts![0]; if (attempt.status === "IN_PROGRESS") { router.push(`/student/attempt/${attempt.id}`); } else { router.push(`/student/results/${attempt.id}`); } }} className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold text-[#2dd4bf]" style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)" }}>
                      {e.attempts[0].status === "IN_PROGRESS" ? <>▶ Resume Exam</> : <>📊 View Results</>} <span className="ml-1">→</span>
                    </button>
                  ) : (
                    <button onClick={() => handleStart(e.id)} disabled={e.state !== "ONGOING" || startingId === e.id} className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold ${e.state === "ONGOING" ? "bg-[#2dd4bf] text-[#0B1220]" : "cursor-not-allowed bg-slate-800 text-slate-400"}`}>
                      {startingId === e.id ? <>Starting...</> : e.state === "ONGOING" ? <>Start Exam <span>→</span></> : "Not Available Yet"}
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