// frontend/app/admin/exams/new/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { errMsg, toIso, toLocalInput } from "@/lib/format";
import type { Exam } from "@/lib/types";
import { Notice, PageTitle } from "@/components/ui";
import { useLang } from "@/lib/language-context";

export default function NewExamPage() {
  const router = useRouter();
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);
  const now = new Date();
  const [title, setTitle] = useState("");
  const [targetExam, setTargetExam] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("30");
  const [start, setStart] = useState(toLocalInput(now));
  const [end, setEnd] = useState(toLocalInput(new Date(now.getTime() + 7 * 24 * 3600 * 1000)));
  const [total, setTotal] = useState("10");
  const [passing, setPassing] = useState("4");
  const [shuffle, setShuffle] = useState(true);
  const [tabs, setTabs] = useState("3");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!targetExam) return setError(L("দয়া করে টার্গেট পরীক্ষা সিলেক্ট করুন, যাতে সঠিক শিক্ষার্থীরা এই পরীক্ষা দেখতে পায়।", "Please select a target exam so the right students see this exam."));
    if (!start || !end) return setError(L("পরীক্ষা কখন শুরু ও শেষ হবে তা সিলেক্ট করুন।", "Choose when the exam opens and closes."));
    setBusy(true);
    try {
      const { exam } = await api<{ exam: Exam }>("/exams", {
        body: {
          title: title.trim(),
          targetExam,
          description: description.trim() || null,
          durationMinutes: Number(duration),
          startTime: toIso(start),
          endTime: toIso(end),
          totalMarks: Number(total),
          passingMarks: Number(passing),
          shuffleQuestions: shuffle,
          maxTabSwitches: Number(tabs),
        },
      });
      router.replace(`/admin/exams/${exam.id}`);
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle title={L("নতুন পরীক্ষা", "New Exam")}>
        <Link href="/admin/dashboard" className="btn">{L("বাতিল", "Cancel")}</Link>
      </PageTitle>

      <form onSubmit={onSubmit} className="panel max-w-2xl space-y-5 p-6">

        {/* Title */}
        <div>
          <label className="label" htmlFor="title">{L("শিরোনাম", "Title")} *</label>
          <input id="title" required minLength={3} maxLength={200} className="input"
            placeholder={L("যেমন: SSC ক্লাস ৯ গণিত মক টেস্ট", "e.g. SSC Class 9 Math Mock Test")}
            value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        {/* Target Exam */}
        <div>
          <label className="label" htmlFor="targetExam">
            {L("টার্গেট পরীক্ষার ক্যাটাগরি", "Target Exam Category")} *
            <span style={{ fontSize: "12px", color: "var(--muted)", marginLeft: "8px", fontWeight: 400 }}>
              {L("শুধু এই টার্গেট পরীক্ষার শিক্ষার্থীরাই এই পরীক্ষা দেখতে পাবে", "Only students with this Target Exam will see this exam")}
            </span>
          </label>
          <select id="targetExam" required className="input"
            value={targetExam} onChange={(e) => setTargetExam(e.target.value)}>
            <option value="">— {L("ক্যাটাগরি সিলেক্ট করুন", "Select category")} —</option>
            <option value="Class 9-10">{L("ক্লাস ৯-১০", "Class 9-10")}</option>
            <option value="HSC 11-12">{L("HSC ১১-১২", "HSC 11-12")}</option>
            <option value="English (Basic to Advance)">{L("ইংরেজি (বেসিক থেকে অ্যাডভান্স)", "English (Basic to Advance)")}</option>
            <option value="Admission">{L("ভর্তি পরীক্ষা", "Admission")}</option>
            <option value="Nursing">{L("নার্সিং", "Nursing")}</option>
            <option value="Primary Teacher">{L("প্রাইমারি শিক্ষক", "Primary Teacher")}</option>
            <option value="BCS">BCS</option>
            <option value="Bank Job">{L("ব্যাংক জব", "Bank Job")}</option>
            <option value="Niyogon">{L("নিয়োগ", "Niyogon")}</option>
            <option value="All Job Preparation">{L("সব চাকরির প্রস্তুতি", "All Job Preparation")}</option>
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="label" htmlFor="desc">{L("বিবরণ (ঐচ্ছিক)", "Description (optional)")}</label>
          <textarea id="desc" rows={3} maxLength={2000} className="input"
            placeholder={L("এই পরীক্ষা সম্পর্কে সংক্ষিপ্ত তথ্য…", "Brief info about this exam…")}
            value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        {/* Open / Close */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="start">{L("শুরু হবে", "Opens")}</label>
            <input id="start" type="datetime-local" required className="input"
              value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="end">{L("শেষ হবে", "Closes")}</label>
            <input id="end" type="datetime-local" required className="input"
              value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>

        {/* Marks + duration */}
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="dur">{L("সময় (মিনিট)", "Time allowed (minutes)")}</label>
            <input id="dur" type="number" min={1} max={600} required className="input"
              value={duration} onChange={(e) => setDuration(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="total">{L("মোট নম্বর", "Total marks")}</label>
            <input id="total" type="number" min={1} required className="input"
              value={total} onChange={(e) => setTotal(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="pass">{L("পাস নম্বর", "Passing marks")}</label>
            <input id="pass" type="number" min={0} required className="input"
              value={passing} onChange={(e) => setPassing(e.target.value)} />
          </div>
        </div>

        {/* Tab switches + shuffle */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="tabs">{L("ট্যাব সুইচের অনুমতি", "Tab switches allowed")}</label>
            <input id="tabs" type="number" min={0} max={20} required className="input"
              value={tabs} onChange={(e) => setTabs(e.target.value)} />
            <p className="hint">{L("এর বেশি হলে অটোমেটিক সাবমিট হয়ে যাবে। 0 = বন্ধ।", "Going over this submits automatically. 0 = off.")}</p>
          </div>
          <label className="flex items-start gap-2 pt-6 text-sm">
            <input type="checkbox" className="mt-1" checked={shuffle}
              onChange={(e) => setShuffle(e.target.checked)} />
            <span>
              <span className="font-semibold">{L("প্রশ্ন এলোমেলো করুন", "Shuffle questions")}</span>
              <span className="hint block">{L("প্রতিটি শিক্ষার্থী আলাদা ক্রমে প্রশ্ন দেখবে।", "Each student sees questions in a different order.")}</span>
            </span>
          </label>
        </div>

        {error && <Notice tone="bad">{error}</Notice>}

        <div className="flex items-center gap-3">
          <button className="btn btn-primary" disabled={busy}>
            {busy ? L("সেভ হচ্ছে…", "Saving…") : L("পরীক্ষা তৈরি করুন", "Create Exam")}
          </button>
          <span className="hint">{L("পরের স্ক্রিনে প্রশ্ন যোগ করবেন।", "You add questions on the next screen.")}</span>
        </div>
      </form>
    </>
  );
}