"use client";

import Link from "next/link";
import { useState } from "react";
import { useLang } from "@/lib/language-context";

const TEXT = {
  en: {
    badge: "Our Students - Real Results",
    title: "Our Students Success Stories",
    desc: "SSC, HSC, University Admission and Job - Our students are getting real results.",
    all: "All",
    ssc: "SSC Result",
    hsc: "HSC Result",
    uni: "University Chance",
    job: "Got Job",
    topper: "Topper",
    score: "Score",
    rank: "Rank",
    exam: "Exam",
    tryFree: "Try Free Exam",
    viewPackages: "View Packages",
    join: "You Can Be Next",
    joinDesc: "Join today, give free exam, see your result. Start your success story.",
  },
  bn: {
    badge: "আমাদের শিক্ষার্থী - বাস্তব ফলাফল",
    title: "আমাদের শিক্ষার্থীদের সাফল্যের গল্প",
    desc: "এসএসসি, এইচএসসি, বিশ্ববিদ্যালয় ভর্তি এবং চাকরি - আমাদের শিক্ষার্থীরা বাস্তব ফলাফল পাচ্ছে।",
    all: "সব",
    ssc: "এসএসসি ফলাফল",
    hsc: "এইচএসসি ফলাফল",
    uni: "বিশ্ববিদ্যালয় চান্স",
    job: "চাকরি পেয়েছে",
    topper: "টপার",
    score: "স্কোর",
    rank: "র‍্যাংক",
    exam: "পরীক্ষা",
    tryFree: "ফ্রি পরীক্ষা দিন",
    viewPackages: "প্যাকেজ দেখুন",
    join: "পরবর্তী সাফল্য আপনার হতে পারে",
    joinDesc: "আজই যোগ দিন, ফ্রি পরীক্ষা দিন, আপনার ফলাফল দেখুন। আপনার সাফল্যের গল্প শুরু করুন।",
  },
};

// DEMO DATA - You can change names / scores later from Admin
const STUDENTS = [
  // SSC
  { id: 1, name: "Rahim Uddin", nameBn: "রহিম উদ্দিন", type: "ssc", exam: "SSC 2025", examBn: "এসএসসি ২০২৫", result: "GPA 5.00", score: "A+", rank: "1st in School", quote: "Daily mock exam helped me a lot.", quoteBn: "প্রতিদিনের মক পরীক্ষা আমাকে অনেক সাহায্য করেছে।", initial: "R" },
  { id: 2, name: "Mim Akter", nameBn: "মিম আক্তার", type: "ssc", exam: "SSC 2025", examBn: "এসএসসি ২০২৫", result: "GPA 5.00", score: "A+", rank: "Golden A+", quote: "I practiced 100+ exams here.", quoteBn: "আমি এখানে ১০০+ পরীক্ষা দিয়েছি।", initial: "M" },
  { id: 3, name: "Sakib Hasan", nameBn: "সাকিব হাসান", type: "ssc", exam: "SSC 2024", examBn: "এসএসসি ২০২৪", result: "GPA 4.94", score: "A+", rank: "Top 10", quote: "Weak area analysis showed my mistakes.", quoteBn: "দুর্বল জায়গার বিশ্লেষণ আমার ভুল দেখিয়েছে।", initial: "S" },
  // HSC
  { id: 4, name: "【entity-Nusrat Jahan¦canonical_name=Nusrat Jahan】", nameBn: "নুসরাত জাহান", type: "hsc", exam: "HSC 2025", examBn: "এইচএসসি ২০২৫", result: "GPA 5.00", score: "A+", rank: "College Topper", quote: "HSC mock tests were same as board.", quoteBn: "এইচএসসি মক টেস্ট বোর্ডের মতোই ছিল।", initial: "N" },
  { id: 5, name: "Tanvir Ahmed", nameBn: "তানভীর আহমেদ", type: "hsc", exam: "HSC 2025", examBn: "এইচএসসি ২০২৫", result: "GPA 5.00", score: "A+", rank: "Golden A+", quote: "I gave exam every night before HSC.", quoteBn: "এইচএসসির আগে প্রতি রাতে পরীক্ষা দিয়েছি।", initial: "T" },
  { id: 6, name: "Faria Islam", nameBn: "ফারিয়া ইসলাম", type: "hsc", exam: "HSC 2024", examBn: "এইচএসসি ২০২৪", result: "GPA 4.83", score: "A", rank: "Top 5", quote: "English mock helped me most.", quoteBn: "ইংরেজি মক আমাকে সবচেয়ে বেশি সাহায্য করেছে।", initial: "F" },
  // University - DU / RU
  { id: 7, name: "Arif Rahman", nameBn: "আরিফ রহমান", type: "uni", exam: "DU Chance - B Unit", examBn: "ঢাবি চান্স - বি ইউনিট", result: "DU - Merit 245", score: "78 / 100", rank: "DU Chance", quote: "Admission mocks made DU easy.", quoteBn: "ভর্তি মক ঢাবিকে সহজ করে দিয়েছে।", initial: "A" },
  { id: 8, name: "Sadia Rahman", nameBn: "সাদিয়া রহমান", type: "uni", exam: "RU Chance - A Unit", examBn: "রাবি চান্স - এ ইউনিট", result: "RU - Merit 112", score: "82 / 100", rank: "RU Chance", quote: "I practiced DU + RU pattern here.", quoteBn: "আমি এখানে ঢাবি + রাবি প্যাটার্ন প্র্যাকটিস করেছি।", initial: "S" },
  { id: 9, name: "Mehedi Hasan", nameBn: "মেহেদী হাসান", type: "uni", exam: "DU Chance - C Unit", examBn: "ঢাবি চান্স - সি ইউনিট", result: "DU - Merit 389", score: "75 / 100", rank: "DU Chance", quote: "Time management I learned from mocks.", quoteBn: "মক থেকে টাইম ম্যানেজমেন্ট শিখেছি।", initial: "M" },
  { id: 10, name: "Jannat Ferdous", nameBn: "জান্নাত ফেরদৌস", type: "uni", exam: "RU + CU Chance", examBn: "রাবি + চবি চান্স", result: "RU - Merit 98", score: "85 / 100", rank: "Double Chance", quote: "Got chance in both RU and CU.", quoteBn: "রাবি এবং চবি দুটোতেই চান্স পেয়েছি।", initial: "J" },
  // Job - BCS / Bank / Primary / Nursing
  { id: 11, name: "Kamal Hossain", nameBn: "কামাল হোসেন", type: "job", exam: "BCS Preliminary", examBn: "বিসিএস প্রিলি", result: "BCS - Passed Preli", score: "132 / 200", rank: "Preli Passed", quote: "BCS model tests were real exam level.", quoteBn: "বিসিএস মডেল টেস্ট আসল পরীক্ষার মতো ছিল।", initial: "K" },
  { id: 12, name: "Rina Akter", nameBn: "রিনা আক্তার", type: "job", exam: "Primary Teacher", examBn: "প্রাইমারি শিক্ষক", result: "Primary - Selected", score: "68 / 80", rank: "Got Job", quote: "Got primary teacher job in first try.", quoteBn: "প্রথম চেষ্টাতেই প্রাইমারি শিক্ষক চাকরি পেয়েছি।", initial: "R" },
  { id: 13, name: "Shamim Reza", nameBn: "শামীম রেজা", type: "job", exam: "Bank Job - Officer", examBn: "ব্যাংক জব - অফিসার", result: "Bank - Selected", score: "72 / 100", rank: "Got Job", quote: "Bank math mocks saved my time.", quoteBn: "ব্যাংক ম্যাথ মক আমার সময় বাঁচিয়েছে।", initial: "S" },
  { id: 14, name: "Nursing - Poly", nameBn: "পলি - নার্সিং", type: "job", exam: "Nursing Admission", examBn: "নার্সিং ভর্তি", result: "Nursing - Chance", score: "88 / 100", rank: "Nursing Chance", quote: "Nursing mocks were 100% common.", quoteBn: "নার্সিং মক ১০০% কমন ছিল।", initial: "P" },
];

export default function OurStudentsPage() {
  const { lang } = useLang();
  const tr = TEXT[lang === "bn" ? "bn" : "en"];
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? STUDENTS : STUDENTS.filter((s) => s.type === filter);

  const filters = [
    { id: "all", label: tr.all, count: STUDENTS.length },
    { id: "ssc", label: tr.ssc, count: STUDENTS.filter((s) => s.type === "ssc").length },
    { id: "hsc", label: tr.hsc, count: STUDENTS.filter((s) => s.type === "hsc").length },
    { id: "uni", label: tr.uni, count: STUDENTS.filter((s) => s.type === "uni").length },
    { id: "job", label: tr.job, count: STUDENTS.filter((s) => s.type === "job").length },
  ];

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "0 0 32px", background: "#0B1220" }}>
      <main className="min-h-screen" style={{ background: "#0B1220" }}>
        {/* Header */}
        <section className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0B1220 0%, #10263A 50%, #0d5c5c 100%)", borderBottom: "1px solid rgba(125,211,192,.25)" }}>
          <div className="relative mx-auto max-w-6xl px-4 py-14 text-center sm:py-16">
            <span className="inline-flex rounded-full px-4 py-2 text-sm font-bold text-teal-200" style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)" }}>{tr.badge}</span>
            <h1 className="mt-6 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">{tr.title}</h1>
            <p className="mt-4 text-base text-slate-300 sm:text-lg max-w-2xl mx-auto">{tr.desc}</p>
            <div className="mx-auto mt-7 h-1 w-20 rounded-full bg-[#2dd4bf]" />
            {/* Filter Buttons - SSC / HSC / Uni / Job */}
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {filters.map((f) => (
                <button key={f.id} onClick={() => setFilter(f.id)} className="rounded-full px-4 py-2.5 text-sm font-extrabold" style={filter === f.id ? { background: "#2dd4bf", color: "#0B1220" } : { background: "#0B1220", color: "#fff", border: "1px solid rgba(125,211,192,.3)" }}>
                  {f.label} ({f.count})
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Cards */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) => (
              <div key={s.id} className="rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1" style={{ background: "linear-gradient(180deg, #132e44 0%, #10263A 100%)", border: "1px solid rgba(125,211,192,.2)" }}>
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-black text-[#0B1220]" style={{ background: "#2dd4bf" }}>{s.initial}</div>
                  <div>
                    <h3 className="text-lg font-extrabold text-white">{lang === "bn" ? s.nameBn : s.name}</h3>
                    <p className="text-sm text-teal-300 font-bold">{lang === "bn" ? s.examBn : s.exam}</p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl p-3 text-center" style={{ background: "#0B1220", border: "1px solid #334155" }}>
                    <p className="text-xs text-slate-400">{tr.score}</p>
                    <p className="mt-1 text-base font-extrabold text-white">{s.result}</p>
                  </div>
                  <div className="rounded-xl p-3 text-center" style={{ background: "rgba(45,212,191,.1)", border: "1px solid rgba(45,212,191,.4)" }}>
                    <p className="text-xs text-slate-400">{tr.rank}</p>
                    <p className="mt-1 text-base font-extrabold text-teal-300">{s.rank}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-300">“{lang === "bn" ? s.quoteBn : s.quote}”</p>
                <span className="mt-4 inline-block rounded-full px-3 py-1 text-xs font-bold text-amber-300" style={{ background: "rgba(251,191,36,.12)", border: "1px solid rgba(251,191,36,.4)" }}>✓ {tr.topper}</span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-12 rounded-2xl p-8 text-center" style={{ background: "linear-gradient(135deg, #0B1220 0%, #10263A 100%)", border: "1px solid rgba(125,211,192,.2)" }}>
            <h3 className="text-2xl font-extrabold text-white">{tr.join}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">{tr.joinDesc}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/free-exam" className="rounded-xl px-6 py-3 text-sm font-extrabold text-[#0B1220] hover:brightness-110" style={{ background: "#2dd4bf" }}>{tr.tryFree} →</Link>
              <Link href="/tutorials/class-9-10/packages" className="rounded-xl px-6 py-3 text-sm font-extrabold text-teal-300" style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)" }}>{tr.viewPackages}</Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}