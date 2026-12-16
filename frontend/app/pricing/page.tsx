"use client";

import { useState } from "react";
import Link from "next/link";
import Footer from "@/components/landing/Footer";
import { useLang } from "@/lib/language-context";

const TEXT = {
  en: {
    badge: "EXAM PREMIUM",
    title: "Invest in Your Future",
    subtitle: "First exam is FREE. Then choose a package.",
    monthly: "Monthly",
    yearly: "Yearly - Save 40%",
    try_exam: "Not sure? Try 1 Paid Exam for only ৳49",
    try_exam_btn: "Try 1 Exam for ৳49",
    best_value: "BEST VALUE",
    get_access: "Get Access",
    per_year: "one-time / 1 year",
    per_month: "per month",
    single_title: "Just need one specific category?",
    single_desc: "Single category - 1 Year ৳600 / 1 Month ৳199",
    buy_single: "Buy for ৳600",
    validity: "1 Year Validity",
    academic_title: "Academic Package",
    academic_desc: "Perfect for school and college students.",
    academic_f1: "Class 9-10 & HSC 11-12 Mock Exams",
    academic_f2: "English (Basic to Advance) Tests",
    academic_f3: "Detailed Performance Analytics",
    academic_f4: "Instant Results & Answer Sheets",
    academic_f5: "Priority Support",
    job_title: "Job Preparation",
    job_desc: "The ultimate prep kit for govt job seekers.",
    job_f1: "BCS, Bank Job & Primary Teacher",
    job_f2: "Niyogon & All Job Exams",
    job_f3: "Timed Mock Tests & Question Banks",
    job_f4: "Advanced Analytics (Weak Area Detection)",
    job_f5: "Priority Support",
    mega_title: "Mega Bundle (All Access)",
    mega_desc: "Everything you need for academic & job success.",
    mega_f1: "All Academic Categories",
    mega_f2: "All Job Preparation Categories",
    mega_f3: "Unlimited Mock Exams",
    mega_f4: "Advanced PDF Question Downloads",
    mega_f5: "Premium 1-on-1 Support",
    upcoming: "Upcoming Soon",
  },
  bn: {
    badge: "পরীক্ষা প্রিমিয়াম",
    title: "ভবিষ্যতে বিনিয়োগ করুন",
    subtitle: "প্রথম পরীক্ষা ফ্রি। তারপর প্যাকেজ বেছে নিন।",
    monthly: "মাসিক",
    yearly: "বার্ষিক - ৪০% সাশ্রয়",
    try_exam: "নিশ্চিত নন? মাত্র ৳৪৯ দিয়ে ১টি পেইড পরীক্ষা দিন",
    try_exam_btn: "৳৪৯ দিয়ে ১টি পরীক্ষা দিন",
    best_value: "সেরা মূল্য",
    get_access: "অ্যাক্সেস নিন",
    per_year: "এককালীন / ১ বছর",
    per_month: "প্রতি মাসে",
    single_title: "শুধু ১টি ক্যাটাগরি চান?",
    single_desc: "১টি ক্যাটাগরি - ১ বছর ৳৬০০ / ১ মাস ৳১৯৯",
    buy_single: "৳৬০০ দিয়ে কিনুন",
    validity: "১ বছর মেয়াদ",
    academic_title: "একাডেমিক প্যাকেজ",
    academic_desc: "স্কুল ও কলেজের শিক্ষার্থীদের জন্য।",
    academic_f1: "ক্লাস ৯-১০ ও এইচএসসি ১১-১২ মক পরীক্ষা",
    academic_f2: "ইংরেজি (বেসিক থেকে অ্যাডভান্স) টেস্ট",
    academic_f3: "বিস্তারিত পারফরম্যান্স অ্যানালিটিক্স",
    academic_f4: "সাথে সাথে রেজাল্ট ও উত্তরপত্র",
    academic_f5: "প্রায়োরিটি সাপোর্ট",
    job_title: "চাকরির প্রস্তুতি",
    job_desc: "সরকারি চাকরি প্রার্থীদের জন্য সেরা প্রস্তুতি।",
    job_f1: "বিসিএস, ব্যাংক জব ও প্রাইমারি শিক্ষক",
    job_f2: "নিয়োগ ও সব চাকরির পরীক্ষা",
    job_f3: "টাইমড মক টেস্ট ও প্রশ্ন ব্যাংক",
    job_f4: "অ্যাডভান্সড অ্যানালিটিক্স (দুর্বল জায়গা চিহ্নিত)",
    job_f5: "প্রায়োরিটি সাপোর্ট",
    mega_title: "মেগা বান্ডেল (সব অ্যাক্সেস)",
    mega_desc: "একাডেমিক ও চাকরির সাফল্যের জন্য সবকিছু।",
    mega_f1: "সব একাডেমিক ক্যাটাগরি",
    mega_f2: "সব চাকরির প্রস্তুতি ক্যাটাগরি",
    mega_f3: "আনলিমিটেড মক পরীক্ষা",
    mega_f4: "অ্যাডভান্সড পিডিএফ প্রশ্ন ডাউনলোড",
    mega_f5: "প্রিমিয়াম ১-অন-১ সাপোর্ট",
    upcoming: "শীঘ্রই আসছে",
  },
};

export default function PricingPage() {
  const { lang } = useLang();
  const tr = TEXT[lang === "bn" ? "bn" : "en"];
  const [selectedCategory, setSelectedCategory] = useState("BCS");
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");

  const packages = [
    {
      id: "academic",
      title: tr.academic_title,
      priceYearly: "৳1,000",
      priceMonthly: "৳149",
      validity: tr.validity,
      description: tr.academic_desc,
      features: [tr.academic_f1, tr.academic_f2, tr.academic_f3, tr.academic_f4, tr.academic_f5],
      icon: "🎓",
      isUpcoming: false,
    },
    {
      id: "job",
      title: tr.job_title,
      priceYearly: "৳1,500",
      priceMonthly: "৳199",
      validity: tr.validity,
      description: tr.job_desc,
      features: [tr.job_f1, tr.job_f2, tr.job_f3, tr.job_f4, tr.job_f5],
      icon: "💼",
      isUpcoming: false,
    },
    {
      id: "mega",
      title: tr.mega_title,
      priceYearly: "৳2,000",
      priceMonthly: "৳299",
      validity: tr.validity,
      description: tr.mega_desc,
      features: [tr.mega_f1, tr.mega_f2, tr.mega_f3, tr.mega_f4, tr.mega_f5],
      icon: "🚀",
      highlight: true,
      isUpcoming: false,
    },
  ];

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "0 0 32px", background: "#0B1220" }}>
    <main className="min-h-screen" style={{ background: "#0B1220" }}>
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="text-center mb-10">
          <span className="inline-block rounded-full px-4 py-1 text-xs font-bold text-[#2dd4bf] mb-4" style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)" }}>
            {tr.badge}
          </span>
          <h1 className="text-4xl font-black text-white mb-4">{tr.title}</h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">{tr.subtitle}</p>

          <div className="mt-8 inline-flex rounded-full p-1" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
            <button onClick={() => setBilling("monthly")} className={`rounded-full px-6 py-2 text-sm font-extrabold ${billing === "monthly" ? "text-[#0B1220]" : "text-slate-300"}`} style={billing === "monthly" ? { background: "#2dd4bf" } : {}}>{tr.monthly}</button>
            <button onClick={() => setBilling("yearly")} className={`rounded-full px-6 py-2 text-sm font-extrabold ${billing === "yearly" ? "text-[#0B1220]" : "text-slate-300"}`} style={billing === "yearly" ? { background: "#2dd4bf" } : {}}>{tr.yearly}</button>
          </div>
        </div>

        <div className="mx-auto mb-10 max-w-3xl rounded-2xl p-5 text-center" style={{ background: "rgba(45,212,191,.08)", border: "1px solid rgba(45,212,191,.4)" }}>
          <p className="text-sm font-extrabold text-white">{tr.try_exam}</p>
          <Link href="/free-exam" className="mt-3 inline-block rounded-xl px-5 py-2.5 text-sm font-extrabold text-[#0B1220]" style={{ background: "#2dd4bf" }}>{tr.try_exam_btn}</Link>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {packages.map((pkg) => (
            <div key={pkg.id} className="relative flex flex-col rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1" style={{ background: "#10263A", border: pkg.highlight ? "2px solid #2dd4bf" : "1px solid rgba(125,211,192,.2)" }}>
              {pkg.highlight && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full px-4 py-1 text-xs font-extrabold tracking-wide text-[#0B1220] shadow-md" style={{ background: "#2dd4bf" }}>{tr.best_value}</div>
              )}
              {pkg.isUpcoming && (
                <div className="absolute top-4 right-4 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-300">{tr.upcoming}</div>
              )}
              <div className="text-3xl mb-4">{pkg.icon}</div>
              <h3 className="text-xl font-extrabold text-white mb-1">{pkg.title}</h3>
              <p className="text-sm text-slate-400 mb-6 min-h-">{pkg.description}</p>
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-white">{billing === "yearly" ? pkg.priceYearly : pkg.priceMonthly}</span>
                  <span className="text-sm text-slate-400 font-medium">/ {billing === "yearly" ? tr.per_year : tr.per_month}</span>
                </div>
                <div className="inline-block mt-2 rounded px-2 py-1 text-xs font-bold text-[#2dd4bf]" style={{ background: "rgba(45,212,191,.12)" }}>✓ {pkg.validity}</div>
              </div>
              <ul className="flex-1 space-y-3 mb-8 text-sm text-slate-300">
                {pkg.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2"><span className="text-[#2dd4bf] font-bold mt-0.5">✓</span><span>{feature}</span></li>
                ))}
              </ul>
              {pkg.isUpcoming ? (
                <span className="block w-full text-center py-3 rounded-xl font-extrabold text-amber-300" style={{ background: "rgba(251,191,36,.12)", border: "1px solid rgba(251,191,36,.4)" }}>{tr.upcoming}</span>
              ) : (
                <Link href={`/register?package=${pkg.id}&billing=${billing}`} className="block w-full text-center py-3 rounded-xl font-extrabold text-[#0B1220]" style={{ background: "#2dd4bf" }}>{tr.get_access}</Link>
              )}
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-2xl p-8 max-w-3xl mx-auto text-center" style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}>
          <h3 className="text-xl font-extrabold text-white mb-2">{tr.single_title}</h3>
          <p className="text-slate-400 text-sm mb-6">{tr.single_desc}</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <select className="w-full sm:w-64 rounded-xl px-4 py-2.5 text-sm text-white outline-none" style={{ background: "#0B1220", border: "1px solid #1e293b" }} value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              <option value="Class 9-10">Class 9-10</option>
              <option value="HSC 11-12">HSC 11-12</option>
              <option value="English (Basic to Advance)">English (Basic to Advance)</option>
              <option value="Admission">Admission</option>
              <option value="Nursing">Nursing</option>
              <option value="Primary Teacher">Primary Teacher</option>
              <option value="BCS">BCS</option>
              <option value="Bank Job">Bank Job</option>
              <option value="Niyogon">Niyogon</option>
              <option value="All Job Preparation">All Job Preparation</option>
            </select>
            <Link href={`/register?category=${encodeURIComponent(selectedCategory)}`} className="w-full sm:w-auto px-8 py-2.5 rounded-xl font-extrabold text-[#0B1220]" style={{ background: "#2dd4bf" }}>{tr.buy_single}</Link>
          </div>
        </div>
      </div>
      <Footer />
    </main>
    </div>
  );
}