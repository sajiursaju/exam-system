"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { errMsg, fmtDateTime } from "@/lib/format";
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

export default function AllExamsPage() {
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

  const filtered = useMemo(() => {
    return exams.filter((e) => {
      if (status !== "All" && e.state !== status) return false;
      if (search && !e.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [exams, status, search]);

  if (loading) return <Loading />;

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "24px 16px 32px", background: "#0B1220" }}>
      <div className="space-y-6 pb-8" style={{ maxWidth: 1200, margin: "0 auto" }}>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#2dd4bf]">All Exams</span>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">All Exams</h1>
            <p className="mt-1 text-sm text-slate-400">Table-wise view of all exams - BCS, Nursing, Bank, English, Admission and more.</p>
          </div>
          <Link href="/student/dashboard" className="inline-flex w-fit items-center justify-center rounded-xl px-4 py-2.5 text-sm font-extrabold text-[#0B1220]" style={{ background: "#2dd4bf" }}>
            ← Back to Dashboard
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exam by title..."
            className="rounded-xl px-4 py-3 text-sm text-white outline-none"
            style={{ background: "#10263A", border: "1px solid #334155" }}
          />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl px-4 py-3 text-sm text-white outline-none" style={{ background: "#10263A", border: "1px solid #334155" }}>
            <option value="All">All Status</option>
            <option value="ONGOING">Open Now</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-200" style={{ background: "#10263A", border: "1px solid #334155" }}>
          <span className="h-2 w-2 rounded-full bg-[#2dd4bf]" />
          {filtered.length} Exams Found
        </div>

        {error && <Notice tone="bad">{error}</Notice>}

        {filtered.length === 0 ? (
          <div className="rounded-2xl px-5 py-16 text-center" style={{ background: "#10263A", border: "1px dashed #475569" }}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B1220] text-3xl">📚</div>
            <h3 className="mt-4 text-lg font-extrabold text-white">No Exams Found</h3>
            <p className="mt-2 text-sm text-slate-400">No exams match your filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
            <table className="w-full min-w- text-left text-sm">
              <thead>
                <tr style={{ background: "#0B1220", borderBottom: "1px solid #1e293b" }}>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">Exam</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">Questions</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">Duration</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">Marks</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">Status</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">Schedule</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => {
                  const attempt = e.attempts && e.attempts.length > 0 ? e.attempts[0] : null;
                  return (
                    <tr key={e.id} style={{ borderBottom: "1px solid #1e293b" }}>
                      <td className="px-4 py-4">
                        <p className="font-extrabold text-white">{e.title}</p>
                        <p className="mt-1 text-xs text-slate-400">ID: {e.id}</p>
                      </td>
                      <td className="px-4 py-4 font-bold text-white">{e._count?.questions || 0}</td>
                      <td className="px-4 py-4 text-slate-300">{e.durationMinutes} min</td>
                      <td className="px-4 py-4 text-slate-300">
                        <p className="font-bold text-white">{e.totalMarks}</p>
                        <p className="text-xs text-slate-400">Pass: {e.passingMarks}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-block rounded-full px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide ${e.state === "ONGOING" ? "bg-emerald-500/20 text-emerald-300" : e.state === "UPCOMING" ? "bg-amber-500/20 text-amber-300" : "bg-slate-500/20 text-slate-300"}`}>
                          {e.state === "ONGOING" ? "Open Now" : e.state}
                        </span>
                        {attempt && (
                          <p className="mt-1 text-xs text-[#2dd4bf]">{attempt.status === "IN_PROGRESS" ? "In Progress" : `Score: ${attempt.totalScore}`}</p>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-300">
                        <p><span className="font-semibold text-white">Start:</span> {fmtDateTime(e.startTime)}</p>
                        <p className="mt-1"><span className="font-semibold text-white">End:</span> {fmtDateTime(e.endTime)}</p>
                      </td>
                      <td className="px-4 py-4">
                        {e._count?.questions === 0 ? (
                          <span className="inline-block rounded-xl px-3 py-2 text-xs font-bold text-amber-300" style={{ background: "rgba(251,191,36,.12)", border: "1px solid rgba(251,191,36,.4)" }}>No Questions</span>
                        ) : attempt ? (
                          <button onClick={() => { if (attempt.status === "IN_PROGRESS") { router.push(`/student/attempt/${attempt.id}`); } else { router.push(`/student/results/${attempt.id}`); } }} className="rounded-xl px-4 py-2.5 text-xs font-extrabold text-[#2dd4bf]" style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)" }}>
                            {attempt.status === "IN_PROGRESS" ? "Resume →" : "View Results →"}
                          </button>
                        ) : (
                          <button onClick={() => handleStart(e.id)} disabled={e.state !== "ONGOING" || startingId === e.id} className={`rounded-xl px-4 py-2.5 text-xs font-extrabold ${e.state === "ONGOING" ? "bg-[#2dd4bf] text-[#0B1220]" : "cursor-not-allowed bg-slate-800 text-slate-400"}`}>
                            {startingId === e.id ? "Starting..." : e.state === "ONGOING" ? "Start Exam →" : "Not Available"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}