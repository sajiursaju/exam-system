"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { errMsg, fmtDateTime } from "@/lib/format";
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

export default function AllExamsPage() {
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);
  const router = useRouter();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [startingId, setStartingId] = useState<number | null>(null);

  useEffect(() => {
    api<{ exams: Exam[] }>("/exams")
      .then((d) => setExams(d.exams || []))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exams.filter((e) => {
      if (status !== "All" && e.state !== status) return false;
      if (q && !e.title.toLowerCase().includes(q) && !(e.targetExam || "").toLowerCase().includes(q)) return false;
      return true;
    });
  }, [exams, status, search]);

  if (loading) return <Loading />;

  const statusBadge = (e: Exam) => (
    <span className={`inline-block shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide ${e.state === "ONGOING" ? "bg-emerald-500/20 text-emerald-300" : e.state === "UPCOMING" ? "bg-amber-500/20 text-amber-300" : "bg-slate-500/20 text-slate-300"}`}>
      {e.state === "ONGOING" ? L("এখন খোলা", "Open Now") : e.state === "UPCOMING" ? L("আসন্ন", "Upcoming") : L("সম্পন্ন", "Completed")}
    </span>
  );

  const actionButton = (e: Exam, full: boolean) => {
    const attempt = e.attempts && e.attempts.length > 0 ? e.attempts[0] : null;
    const w = full ? "w-full " : "";
    if (e._count?.questions === 0) {
      return (
        <span className={`${w}inline-block rounded-xl px-3 py-2.5 text-center text-xs font-bold text-amber-300`} style={{ background: "rgba(251,191,36,.12)", border: "1px solid rgba(251,191,36,.4)" }}>
          {L("প্রশ্ন নেই", "No Questions")}
        </span>
      );
    }
    if (attempt) {
      return (
        <button onClick={() => router.push(attempt.status === "IN_PROGRESS" ? `/student/attempt/${attempt.id}` : `/student/results/${attempt.id}`)}
          className={`${w}rounded-xl px-4 py-2.5 text-xs font-extrabold text-[#2dd4bf]`} style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)" }}>
          {attempt.status === "IN_PROGRESS" ? L("চালিয়ে যান →", "Resume →") : L("ফলাফল দেখুন →", "View Results →")}
        </button>
      );
    }
    return (
      <button onClick={() => handleStart(e.id)} disabled={e.state !== "ONGOING" || startingId === e.id}
        className={`${w}rounded-xl px-4 py-2.5 text-xs font-extrabold ${e.state === "ONGOING" ? "bg-[#2dd4bf] text-[#0B1220]" : "cursor-not-allowed bg-slate-800 text-slate-400"}`}>
        {startingId === e.id ? L("শুরু হচ্ছে...", "Starting...") : e.state === "ONGOING" ? L("পরীক্ষা শুরু করুন →", "Start Exam →") : L("পাওয়া যাচ্ছে না", "Not Available")}
      </button>
    );
  };

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "24px 16px 32px", background: "#0B1220", overflowX: "hidden", boxSizing: "border-box" }}>
      <div className="space-y-6 pb-8" style={{ maxWidth: 1200, margin: "0 auto", minWidth: 0 }}>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2dd4bf]">{L("সব পরীক্ষা", "All Exams")}</span>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">{L("সব পরীক্ষা", "All Exams")}</h1>
            <p className="mt-1 text-sm text-slate-400">{L("সব পরীক্ষা - বিসিএস, নার্সিং, ব্যাংক, ইংরেজি, ভর্তি ও আরও।", "All exams - BCS, Nursing, Bank, English, Admission and more.")}</p>
          </div>
          <Link href="/student/dashboard" className="inline-flex w-full shrink-0 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-extrabold text-[#0B1220] sm:w-fit" style={{ background: "#2dd4bf" }}>
            ← {L("ড্যাশবোর্ডে ফিরুন", "Back to Dashboard")}
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder={L("পরীক্ষা বা ক্যাটাগরি খুঁজুন...", "Search exam or category...")}
            className="w-full min-w-0 rounded-xl px-4 py-3 text-base text-white outline-none"
            style={{ background: "#10263A", border: "1px solid #334155", boxSizing: "border-box" }} />
          <select value={status} onChange={(e) => setStatus(e.target.value)}
            className="w-full min-w-0 rounded-xl px-4 py-3 text-base text-white outline-none"
            style={{ background: "#10263A", border: "1px solid #334155", boxSizing: "border-box" }}>
            <option value="All">{L("সব স্ট্যাটাস", "All Status")}</option>
            <option value="ONGOING">{L("এখন খোলা", "Open Now")}</option>
            <option value="UPCOMING">{L("আসন্ন", "Upcoming")}</option>
            <option value="COMPLETED">{L("সম্পন্ন", "Completed")}</option>
          </select>
        </div>

        <div className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-200" style={{ background: "#10263A", border: "1px solid #334155" }}>
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#2dd4bf]" />
          {filtered.length} {L("টি পরীক্ষা পাওয়া গেছে", "Exams Found")}
        </div>

        {error && <Notice tone="bad">{error}</Notice>}

        {filtered.length === 0 ? (
          <div className="rounded-2xl px-5 py-16 text-center" style={{ background: "#10263A", border: "1px dashed #475569" }}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B1220] text-3xl">📚</div>
            <h3 className="mt-4 text-lg font-extrabold text-white">{L("কোনো পরীক্ষা পাওয়া যায়নি", "No Exams Found")}</h3>
            <p className="mt-2 text-sm text-slate-400">{L("আপনার ফিল্টারে কোনো পরীক্ষা মিলছে না।", "No exams match your filter.")}</p>
          </div>
        ) : (
          <>
            {/* Mobile: card */}
            <div className="grid gap-4 md:hidden">
              {filtered.map((e) => {
                const attempt = e.attempts && e.attempts.length > 0 ? e.attempts[0] : null;
                return (
                  <div key={e.id} className="rounded-2xl p-4" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words font-extrabold text-white">{e.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{e.targetExam || L("ক্যাটাগরি নেই", "No category")}</p>
                      </div>
                      {statusBadge(e)}
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl p-2.5" style={{ background: "#0B1220", border: "1px solid #1e293b" }}>
                        <p className="text- font-bold uppercase text-slate-400">{L("প্রশ্ন", "Questions")}</p>
                        <p className="mt-0.5 text-sm font-extrabold text-white">{e._count?.questions || 0}</p>
                      </div>
                      <div className="rounded-xl p-2.5" style={{ background: "#0B1220", border: "1px solid #1e293b" }}>
                        <p className="text- font-bold uppercase text-slate-400">{L("সময়", "Duration")}</p>
                        <p className="mt-0.5 text-sm font-extrabold text-white">{e.durationMinutes} {L("মিনিট", "min")}</p>
                      </div>
                      <div className="rounded-xl p-2.5" style={{ background: "#0B1220", border: "1px solid #1e293b" }}>
                        <p className="text- font-bold uppercase text-slate-400">{L("নম্বর", "Marks")}</p>
                        <p className="mt-0.5 text-sm font-extrabold text-white">{e.totalMarks}<span className="text- font-medium text-slate-400"> ({L("পাস", "Pass")} {e.passingMarks})</span></p>
                      </div>
                    </div>
                    <div className="mt-3 space-y-1 break-words text-xs text-slate-300">
                      <p><span className="font-semibold text-white">{L("শুরু", "Start")}:</span> {fmtDateTime(e.startTime)}</p>
                      <p><span className="font-semibold text-white">{L("শেষ", "End")}:</span> {fmtDateTime(e.endTime)}</p>
                      {attempt && (
                        <p className="font-bold text-[#2dd4bf]">{attempt.status === "IN_PROGRESS" ? L("চলমান", "In Progress") : `${L("স্কোর", "Score")}: ${attempt.totalScore}`}</p>
                      )}
                    </div>
                    <div className="mt-4">{actionButton(e, true)}</div>
                  </div>
                );
              })}
            </div>

            {/* Boro screen: table */}
            <div className="hidden overflow-x-auto rounded-2xl md:block" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
              <table className="w-full min-w- text-left text-sm">
                <thead>
                  <tr style={{ background: "#0B1220", borderBottom: "1px solid #1e293b" }}>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">{L("পরীক্ষা", "Exam")}</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">{L("প্রশ্ন", "Questions")}</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">{L("সময়", "Duration")}</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">{L("নম্বর", "Marks")}</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">{L("স্ট্যাটাস", "Status")}</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">{L("সময়সূচী", "Schedule")}</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">{L("অ্যাকশন", "Action")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((e) => {
                    const attempt = e.attempts && e.attempts.length > 0 ? e.attempts[0] : null;
                    return (
                      <tr key={e.id} style={{ borderBottom: "1px solid #1e293b" }}>
                        <td className="px-4 py-4">
                          <p className="font-extrabold text-white">{e.title}</p>
                          <p className="mt-1 text-xs text-slate-400">{e.targetExam || `ID: ${e.id}`}</p>
                        </td>
                        <td className="px-4 py-4 font-bold text-white">{e._count?.questions || 0}</td>
                        <td className="whitespace-nowrap px-4 py-4 text-slate-300">{e.durationMinutes} {L("মিনিট", "min")}</td>
                        <td className="px-4 py-4 text-slate-300">
                          <p className="font-bold text-white">{e.totalMarks}</p>
                          <p className="text-xs text-slate-400">{L("পাস", "Pass")}: {e.passingMarks}</p>
                        </td>
                        <td className="px-4 py-4">
                          {statusBadge(e)}
                          {attempt && (
                            <p className="mt-1 text-xs text-[#2dd4bf]">{attempt.status === "IN_PROGRESS" ? L("চলমান", "In Progress") : `${L("স্কোর", "Score")}: ${attempt.totalScore}`}</p>
                          )}
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-300">
                          <p><span className="font-semibold text-white">{L("শুরু", "Start")}:</span> {fmtDateTime(e.startTime)}</p>
                          <p className="mt-1"><span className="font-semibold text-white">{L("শেষ", "End")}:</span> {fmtDateTime(e.endTime)}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">{actionButton(e, false)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}