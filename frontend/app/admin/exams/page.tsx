"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { errMsg, fmtDateTime } from "@/lib/format";
import type { Exam } from "@/lib/types";
import { Badge, Loading, Notice, stateTone } from "@/components/ui";
import { useUser } from "@/components/Shell";
import { useLang } from "@/lib/language-context";

export default function AdminExamsPage() {
  const me = useUser();
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    api<{ exams: Exam[] }>("/exams")
      .then((d) => setExams(d.exams))
      .catch((e) => setError(errMsg(e)));
  }, []);

  async function handleDelete(id: number) {
    if (!confirm(L("এই পরীক্ষাটি মুছে ফেলবেন? এটি আর ফেরত আনা যাবে না।", "Delete this exam? This cannot be undone."))) return;
    setDeletingId(id);
    try {
      await api(`/exams/${id}`, { method: "DELETE" });
      setExams((prev) => prev?.filter((e) => e.id !== id) ?? null);
    } catch (e) {
      alert(errMsg(e));
    } finally {
      setDeletingId(null);
    }
  }

  const staff = me.role === "ADMIN" || me.role === "TEACHER";

  const stateLabel = (state: string) =>
    state === "ONGOING" ? L("এখন খোলা", "Open Now") :
    state === "UPCOMING" ? L("আসন্ন", "Upcoming") :
    state === "COMPLETED" ? L("সম্পন্ন", "Completed") : state;

  return (
    <div>
      {/* Page header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: 700, margin: 0 }}>📝 {L("পরীক্ষা", "Exams")}</h1>
          <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "4px" }}>
            {me.role === "TEACHER" ? L("আপনার তৈরি করা পরীক্ষা।", "Exams you created.") : L("সিস্টেমের সব পরীক্ষা।", "All exams in the system.")}
          </p>
        </div>
        {staff && (
          <Link href="/admin/exams/new" className="btn btn-primary">
            + {L("নতুন পরীক্ষা", "New Exam")}
          </Link>
        )}
      </div>

      {error && <Notice tone="bad">{error}</Notice>}
      {!exams && !error && <Loading />}

      {exams && exams.length === 0 && (
        <div className="panel p-6 text-sm">
          <p className="mb-3">{L("এখনো কোনো পরীক্ষা নেই।", "No exams yet.")}</p>
          {staff && (
            <Link href="/admin/exams/new" className="btn btn-primary">
              {L("আপনার প্রথম পরীক্ষা তৈরি করুন", "Create your first exam")}
            </Link>
          )}
        </div>
      )}

      {exams && exams.length > 0 && (
        <div className="panel overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>{L("শিরোনাম", "Title")}</th>
                <th>{L("টার্গেট", "Target")}</th>
                <th>{L("স্ট্যাটাস", "Status")}</th>
                <th>{L("শুরু", "Opens")}</th>
                <th>{L("শেষ", "Closes")}</th>
                <th>{L("প্রশ্ন", "Questions")}</th>
                <th>{L("জমা", "Submissions")}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {exams.map((e, i) => (
                <tr key={e.id}>
                  <td style={{ color: "var(--muted)", fontSize: "13px" }}>{i + 1}</td>
                  <td className="font-medium">{e.title}</td>
                  <td style={{ fontSize: "13px", color: "var(--muted)" }}>
                    {e.targetExam ?? <span style={{ color: "var(--muted)" }}>—</span>}
                  </td>
                  <td>
                    <Badge tone={stateTone(e.state)}>{stateLabel(e.state)}</Badge>
                  </td>
                  <td>{fmtDateTime(e.startTime)}</td>
                  <td>{fmtDateTime(e.endTime)}</td>
                  <td>{e._count?.questions ?? 0}</td>
                  <td>{e._count?.attempts ?? 0}</td>
                  <td>
                    <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                      <Link href={`/admin/exams/${e.id}`} className="btn btn-sm">
                        {L("পরিচালনা", "Manage")}
                      </Link>

                      {staff && (
                        <button
                          onClick={() => handleDelete(e.id)}
                          disabled={deletingId === e.id}
                          className="btn btn-sm"
                          style={{
                            color: "#b91c1c",
                            background: "#fef2f2",
                            border: "1px solid #fecaca",
                            opacity: deletingId === e.id ? 0.5 : 1,
                          }}
                        >
                          {deletingId === e.id ? "..." : L("মুছুন", "Delete")}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}