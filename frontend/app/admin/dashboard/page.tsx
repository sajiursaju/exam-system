// frontend/app/admin/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api";
import { errMsg, fmtDateTime } from "@/lib/format";
import type { Exam } from "@/lib/types";
import { Badge, Loading, Notice, stateTone } from "@/components/ui";
import { useUser } from "@/components/Shell";
import UsersPanel from "@/components/UsersPanel";
import { useLang } from "@/lib/language-context";

type Counts = { students: number; teachers: number; pending: number };

function StatCard({ label, value, icon, href }: { label: string; value: number | string; icon: string; href?: string }) {
  const inner = (
    <div style={{
      background: "var(--surface)",
      border: "1px solid var(--line)",
      borderRadius: "10px",
      padding: "20px 24px",
      display: "flex",
      alignItems: "center",
      gap: "16px",
      transition: "box-shadow 0.15s",
      cursor: href ? "pointer" : "default",
    }}>
      <div style={{
        fontSize: "28px",
        width: 48, height: 48,
        background: "var(--accent-soft, #f0f4ff)",
        borderRadius: "10px",
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: "26px", fontWeight: 700, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: "13px", color: "var(--muted)", marginTop: "4px" }}>{label}</div>
      </div>
    </div>
  );
  if (href) return <Link href={href} style={{ textDecoration: "none", color: "inherit" }}>{inner}</Link>;
  return inner;
}

export default function AdminDashboard() {
  const me = useUser();
  const pathname = usePathname();
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ exams: Exam[] }>("/exams")
      .then((d) => setExams(d.exams))
      .catch((e) => setError(errMsg(e)));

    if (me.role === "ADMIN" || me.role === "TEACHER") {
      api<Counts>("/admin/people/counts")
        .then(setCounts)
        .catch(() => setCounts(null));
    }
  }, [me.role]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#users") {
      const timer = setTimeout(() => {
        const element = document.getElementById("users");
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  const open = exams?.filter((e) => e.state === "ONGOING").length ?? 0;
  const submissions = exams?.reduce((n, e) => n + (e._count?.attempts ?? 0), 0) ?? 0;

  const stateLabel = (state: string) =>
    state === "ONGOING" ? L("এখন খোলা", "Open Now") :
    state === "UPCOMING" ? L("আসন্ন", "Upcoming") :
    state === "COMPLETED" ? L("সম্পন্ন", "Completed") : state;

  return (
    <div>
      {/* Page header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: 700, margin: 0 }}>{L("ড্যাশবোর্ড", "Dashboard")}</h1>
          <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "4px" }}>
            {me.role === "TEACHER" ? L("আপনি শুধু আপনার পরীক্ষা দেখতে পাবেন।", "You see only your exams.") : L("সব কার্যক্রমের সারসংক্ষেপ।", "Overview of all activity.")}
          </p>
        </div>
        <Link href="/admin/exams/new" className="btn btn-primary">+ {L("নতুন পরীক্ষা", "New Exam")}</Link>
      </div>

      {/* Stat cards */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
        gap: "16px",
        marginBottom: "32px",
      }}>
        {me.role === "ADMIN" && (
          <StatCard label={L("মোট শিক্ষার্থী", "Total Students")} value={counts?.students ?? "—"} icon="🎓" href="/admin/dashboard#users" />
        )}
        {me.role === "ADMIN" && (
          <StatCard label={L("শিক্ষক", "Teachers")} value={counts?.teachers ?? "—"} icon="👨🏫" href="/admin/dashboard#users" />
        )}
        {me.role === "ADMIN" && counts?.pending ? (
          <StatCard label={L("অনুমোদনের অপেক্ষায়", "Pending Approval")} value={counts.pending} icon="⏳" href="/admin/dashboard#users" />
        ) : null}
        <StatCard label={L("মোট পরীক্ষা", "Total Exams")} value={exams?.length ?? "—"} icon="📝" />
        <StatCard label={L("এখন লাইভ", "Live Now")} value={open} icon="🟢" />
        <StatCard label={L("জমা", "Submissions")} value={submissions} icon="📋" />
      </div>

      {error && <Notice tone="bad">{error}</Notice>}
      {!exams && !error && <Loading />}

      {/* Exams table */}
      {exams && (
        <div>
          <h2 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "12px" }}>
            {L("সব পরীক্ষা", "All Exams")}
          </h2>

          {exams.length === 0 ? (
            <div className="panel p-6 text-sm">
              <p className="mb-3">{L("এখনো কোনো পরীক্ষা নেই।", "No exams yet.")}</p>
              <Link href="/admin/exams/new" className="btn btn-primary">{L("আপনার প্রথম পরীক্ষা তৈরি করুন", "Create your first exam")}</Link>
            </div>
          ) : (
            <div className="panel overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>{L("শিরোনাম", "Title")}</th>
                    <th>{L("স্ট্যাটাস", "Status")}</th>
                    <th>{L("শুরু", "Opens")}</th>
                    <th>{L("শেষ", "Closes")}</th>
                    <th>{L("প্রশ্ন", "Questions")}</th>
                    <th>{L("জমা", "Submissions")}</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {exams.map((e) => (
                    <tr key={e.id}>
                      <td className="font-medium">{e.title}</td>
                      <td><Badge tone={stateTone(e.state)}>{stateLabel(e.state)}</Badge></td>
                      <td>{fmtDateTime(e.startTime)}</td>
                      <td>{fmtDateTime(e.endTime)}</td>
                      <td>{e._count?.questions ?? 0}</td>
                      <td>{e._count?.attempts ?? 0}</td>
                      <td className="text-right">
                        <Link href={`/admin/exams/${e.id}`} className="btn btn-sm">{L("পরিচালনা", "Manage")}</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Users panel (admin only) */}
      {me.role === "ADMIN" && (
        <div id="users" style={{ marginTop: "40px" }}>
          <UsersPanel />
        </div>
      )}
    </div>
  );
}