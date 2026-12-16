"use client";

import Link from "next/link";
import { categories, type Category } from "@/lib/tutorialData";
import { useLang } from "@/lib/language-context";

const TEXT = {
  en: {
    badge: "Learn • Practice • Succeed",
    title: "Tutorials & Video Courses",
    subtitle: "Choose your learning category to explore the syllabus and available video courses.",
    academic_label: "School & College",
    academic_title: "Academic (Class 9-12)",
    academic_desc: "Explore academic subjects and learning resources.",
    job_label: "Career & Recruitment",
    job_title: "Govt Job Preparation",
    job_desc: "Prepare for government job examinations with structured learning resources.",
    skill_label: "Skills & Career",
    skill_title: "AI, Software & Skills",
    skill_desc: "Learn AI, software, freelancing and skills for future career.",
    view: "View Syllabus",
    free_title: "First Exam Is Free",
    free_desc: "Just sign up, give exam, see result instantly.",
    free_btn: "Start Free Exam",
    upcoming: "Upcoming Soon",
  },
  bn: {
    badge: "শিখুন • অনুশীলন করুন • সফল হোন",
    title: "টিউটোরিয়াল ও ভিডিও কোর্স",
    subtitle: "সিলেবাস এবং ভিডিও কোর্স দেখতে আপনার শেখার ক্যাটাগরি বেছে নিন।",
    academic_label: "স্কুল ও কলেজ",
    academic_title: "একাডেমিক (ক্লাস ৯-১২)",
    academic_desc: "একাডেমিক বিষয় ও শেখার রিসোর্স দেখুন।",
    job_label: "ক্যারিয়ার ও নিয়োগ",
    job_title: "সরকারি চাকরির প্রস্তুতি",
    job_desc: "সুশৃঙ্খল শেখার রিসোর্স দিয়ে সরকারি চাকরির পরীক্ষার প্রস্তুতি নিন।",
    skill_label: "স্কিল ও ক্যারিয়ার",
    skill_title: "এআই, সফটওয়্যার ও স্কিল",
    skill_desc: "ভবিষ্যৎ ক্যারিয়ারের জন্য এআই, সফটওয়্যার, ফ্রিল্যান্সিং ও স্কিল শিখুন।",
    view: "সিলেবাস দেখুন",
    free_title: "প্রথম পরীক্ষা ফ্রি",
    free_desc: "শুধু সাইন আপ করুন, পরীক্ষা দিন, সাথে সাথে রেজাল্ট দেখুন।",
    free_btn: "ফ্রি পরীক্ষা শুরু করুন",
    upcoming: "শীঘ্রই আসছে",
  },
};

function CategoryCard({ category, lang, viewText, upcomingText }: { category: Category; lang: string; viewText: string; upcomingText: string }) {
  const isUpcoming = (category as any).isUpcoming === true;
  const name = lang === "bn" ? category.nameBn : category.name;

  return (
    <Link
      href={`/tutorials/${category.slug}`}
      className="group relative flex flex-col rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
      style={{ background: "linear-gradient(180deg, #132e44 0%, #10263A 100%)", border: "1px solid rgba(125,211,192,.2)" }}
    >
      {isUpcoming && (
        <span className="absolute top-4 right-4 rounded-full px-3 py-1 text-xs font-extrabold text-amber-300" style={{ background: "#422006", border: "1px solid rgba(251,191,36,.5)" }}>
          {upcomingText}
        </span>
      )}
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#0B1220] text-3xl transition-all duration-300 group-hover:bg-[#2dd4bf] group-hover:text-[#0B1220]" style={{ border: "1px solid rgba(125,211,192,.2)" }}>
        {category.icon}
      </div>

      <h3 className="mt-5 text-lg font-extrabold text-white transition group-hover:text-[#2dd4bf]">
        {name}
      </h3>

      <p className="mt-3 flex-1 text-sm leading-7 text-slate-400">
        {category.description}
      </p>

      <div className="mt-6 pt-4" style={{ borderTop: "1px solid #1e293b" }}>
        <span className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold text-[#2dd4bf] transition-all duration-300 group-hover:bg-[#2dd4bf] group-hover:text-[#0B1220]" style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)" }}>
          {viewText}
          <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </span>
      </div>
    </Link>
  );
}

export default function TutorialsPage() {
  const { lang } = useLang();
  const tr = TEXT[lang === "bn" ? "bn" : "en"];

  const academic = categories.filter((c) => c.group === "academic");
  const job = categories.filter((c) => c.group === "job");
  const skill = categories.filter((c) => c.group === "skill");

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "0 0 32px", background: "#0B1220" }}>
      <main className="min-h-screen" style={{ background: "#0B1220" }}>
        {/* Hero */}
        <section className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0B1220 0%, #10263A 50%, #0d5c5c 100%)", borderBottom: "1px solid rgba(125,211,192,.25)" }}>
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-teal-300 blur-3xl" />
            <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-cyan-300 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 py-16 text-center sm:py-20">
            <span className="inline-flex rounded-full px-4 py-2 text-sm font-bold text-teal-200" style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)" }}>
              {tr.badge}
            </span>

            <h1 className="mt-6 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
              {tr.title}
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              {tr.subtitle}
            </p>

            <div className="mx-auto mt-8 h-1 w-20 rounded-full bg-[#2dd4bf]" />
          </div>
        </section>

        {/* Categories */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
          {/* Academic */}
          <div>
            <div className="mb-6">
              <p className="text-sm font-bold uppercase tracking-widest text-[#2dd4bf]">{tr.academic_label}</p>
              <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">📚 {tr.academic_title}</h2>
              <p className="mt-2 text-sm text-slate-400">{tr.academic_desc}</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {academic.map((c) => (
                <CategoryCard key={c.slug} category={c} lang={lang} viewText={tr.view} upcomingText={tr.upcoming} />
              ))}
            </div>
          </div>

          {/* Job */}
          <div className="mt-16">
            <div className="mb-6">
              <p className="text-sm font-bold uppercase tracking-widest text-[#2dd4bf]">{tr.job_label}</p>
              <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">💼 {tr.job_title}</h2>
              <p className="mt-2 text-sm text-slate-400">{tr.job_desc}</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {job.map((c) => (
                <CategoryCard key={c.slug} category={c} lang={lang} viewText={tr.view} upcomingText={tr.upcoming} />
              ))}
            </div>
          </div>

          {/* Skills - AI, Software & Other */}
          {skill.length > 0 && (
            <div className="mt-16">
              <div className="mb-6">
                <p className="text-sm font-bold uppercase tracking-widest text-[#2dd4bf]">{tr.skill_label}</p>
                <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">🤖 {tr.skill_title}</h2>
                <p className="mt-2 text-sm text-slate-400">{tr.skill_desc}</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {skill.map((c) => (
                  <CategoryCard key={c.slug} category={c} lang={lang} viewText={tr.view} upcomingText={tr.upcoming} />
                ))}
              </div>
            </div>
          )}

          {/* Bottom CTA */}
          <div className="mt-16 rounded-2xl p-8 text-center" style={{ background: "linear-gradient(135deg, #0B1220 0%, #10263A 50%, #0d5c5c 100%)", border: "1px solid rgba(125,211,192,.25)" }}>
            <h3 className="text-xl font-black text-white">{tr.free_title}</h3>
            <p className="mt-2 text-sm text-slate-300">{tr.free_desc}</p>
            <Link href="/free-exam" className="mt-4 inline-flex rounded-xl px-6 py-3 text-sm font-extrabold text-[#0B1220] hover:brightness-110" style={{ background: "#2dd4bf", boxShadow: "0 10px 20px rgba(45,212,191,.3)" }}>
              {tr.free_btn} →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}