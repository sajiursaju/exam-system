"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { getCategory } from "@/lib/tutorialData";
import { useLang } from "@/lib/language-context";

const TEXT = {
  en: {
    badge: "Choose Your Learning Plan",
    title: "Choose Your Package",
    back: "Back to Syllabus",
    course: "Live Course",
    exam: "Exam Only",
    popular: "Most Popular",
    access: "access",
    included: "What's included",
    enroll: "Enroll Now",
    ready: "Ready to start learning?",
    readyDesc: "Select your preferred package above and begin your learning journey.",
    tryFree: "Try Free Exam First",
    upcoming: "Upcoming Soon",
    perMonth: "1 Month",
    per3Month: "3 Months",
    per6Month: "6 Months",
    perYear: "1 Year",
    fullCourse: "Full Course - 1 Year",
    fullDesc: "One full package for this course - all videos, notes, exams. For 1 year.",
    live: "LIVE CLASS",
    liveProject: "Live Project",
    schedule: "Schedule",
    noRecorded: "No recorded course - 100% Live Class + Live Project",
  },
  bn: {
    badge: "আপনার শেখার প্ল্যান বেছে নিন",
    title: "আপনার প্যাকেজ বেছে নিন",
    back: "সিলেবাসে ফিরে যান",
    course: "লাইভ কোর্স",
    exam: "শুধু পরীক্ষা",
    popular: "সবচেয়ে জনপ্রিয়",
    access: "অ্যাক্সেস",
    included: "যা যা থাকছে",
    enroll: "এখনই ভর্তি হোন",
    ready: "শেখা শুরু করতে প্রস্তুত?",
    readyDesc: "উপরে আপনার পছন্দের প্যাকেজটি বেছে নিয়ে আপনার শেখার যাত্রা শুরু করুন।",
    tryFree: "আগে ফ্রি পরীক্ষা দিন",
    upcoming: "শীঘ্রই আসছে",
    perMonth: "১ মাস",
    per3Month: "৩ মাস",
    per6Month: "৬ মাস",
    perYear: "১ বছর",
    fullCourse: "ফুল কোর্স - ১ বছর",
    fullDesc: "এই কোর্সের জন্য একটাই ফুল প্যাকেজ - সব ভিডিও, নোট, পরীক্ষা। ১ বছরের জন্য।",
    live: "লাইভ ক্লাস",
    liveProject: "লাইভ প্রজেক্ট",
    schedule: "সময়সূচী",
    noRecorded: "কোনো রেকর্ডেড কোর্স না - ১০০% লাইভ ক্লাস + লাইভ প্রজেক্ট",
  },
};

export default function PackagesPage() {
  const { lang } = useLang();
  const tr = TEXT[lang === "bn" ? "bn" : "en"];
  const params = useParams();
  const router = useRouter();
  const slug = params.category as string;
  const isAISoftware = slug === "ai-software-development";
  const [type, setType] = useState<"exam" | "course">(isAISoftware ? "course" : "exam");

  const category = getCategory(slug);
  if (!category) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: "#0B1220" }}>
        <p className="text-white">Not Found</p>
      </div>
    );
  }

  const handleEnroll = (pkgId: string) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const checkoutUrl = `/checkout?category=${category.slug}&package=${pkgId}&type=${type}`;
    // Enroll -> Sign Up for Enrol
    if (!token) {
      router.push(`/register?role=student&next=${encodeURIComponent(checkoutUrl)}`);
    } else {
      router.push(checkoutUrl);
    }
  };

  // Usual Exam Packages - For SSC, HSC, BCS etc Only
  const examPackages = [
    { id: "exam-1m", name: "Exam", price: 79, duration: tr.perMonth, popular: false, features: ["All exams of this category", "Instant Result", "Answer Sheet", "Ranking"] },
    { id: "exam-3m", name: "Exam", price: 199, duration: tr.per3Month, popular: false, features: ["All exams of this category", "Instant Result", "Answer Sheet", "Weak Area Analysis", "Ranking"] },
    { id: "exam-6m", name: "Exam", price: 399, duration: tr.per6Month, popular: false, features: ["All exams of this category", "Instant Result", "Answer Sheet", "Weak Area Analysis", "Ranking", "Priority Support"] },
    { id: "exam-1y", name: "Exam", price: 799, duration: tr.perYear, popular: true, features: ["All exams of this category", "Instant Result", "Answer Sheet", "Weak Area Analysis", "Ranking", "Priority Support", "Full Year Access"] },
  ];

  // Usual Course - Upcoming Only
  const coursePackages = [
    { id: "course-full", name: tr.fullCourse, price: tr.upcoming, duration: tr.perYear, popular: true, features: ["All videos of this course", "Notes & PDF", "All exams of this course", "Live Support", "Certificate", "1 Year Full Access"] },
  ];

  // AI & Software - LIVE ONLY - Syllabus Wise - 3 Packages
  const aiPackages = [
    {
      id: "ai-frontend",
      name: "Frontend Live",
      price: 1999,
      duration: "2 Months",
      popular: false,
      schedule: "Sat, Mon, Wed - 8 PM",
      project: "Portfolio + Landing Page - Live",
      features: ["HTML, CSS, JavaScript - Live", "React + Next.js - Live", "Tailwind + Responsive - Live", "Live Project - Portfolio", "Live Class - No Recorded", "Certificate"],
    },
    {
      id: "ai-fullstack",
      name: "Full Stack + AI",
      price: 3499,
      duration: "4 Months",
      popular: true,
      schedule: "Sat, Sun, Tue, Thu - 8 PM",
      project: "Full Shop / Exam System with AI - Live",
      features: ["Everything in Frontend Live", "Backend - Node + Database - Live", "AI Tools - Prompt + Save Money Tricks - Live", "AI in Loop in Software - Live", "Live Project - Full System", "Certificate + Job Support"],
    },
    {
      id: "ai-pro",
      name: "Complete Pro - AI Agent",
      price: 5999,
      duration: "6 Months",
      popular: false,
      schedule: "5 Days / Week - 8 PM + 1:1",
      project: "AI Agent for Real Business - Live",
      features: ["Everything in Full Stack", "Machine Learning Basics - Live", "AI Agent Building - Live", "AI in Any Business Software - Live", "Cyber Security Basics - Live", "Live Project - Sell to Client", "Freelancing + Job Support"],
    },
  ];

  // Choose packages
  let packages: any[] = [];
  if (isAISoftware) packages = aiPackages;
  else packages = type === "exam" ? examPackages : coursePackages;

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "0 0 32px", background: "#0B1220" }}>
      <main className="min-h-screen" style={{ background: "#0B1220" }}>
        <section className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0B1220 0%, #10263A 50%, #0d5c5c 100%)", borderBottom: "1px solid rgba(125,211,192,.25)" }}>
          <div className="relative mx-auto max-w-6xl px-4 py-14 text-center sm:py-16">
            <span className="inline-flex rounded-full px-4 py-2 text-sm font-bold text-teal-200" style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)" }}>{tr.badge}</span>
            <h1 className="mt-6 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">{tr.title}</h1>
            <p className="mt-4 text-base text-slate-300 sm:text-lg">{category.icon} {lang === "bn" ? category.nameBn : category.name}</p>
            {isAISoftware && <p className="mt-3 text-sm font-bold text-amber-300">{tr.noRecorded}</p>}
            <div className="mx-auto mt-7 h-1 w-20 rounded-full bg-[#2dd4bf]" />
            {!isAISoftware && (
              <div className="mt-8 inline-flex rounded-full p-1" style={{ background: "#0B1220", border: "1px solid rgba(125,211,192,.3)" }}>
                <button onClick={() => setType("exam")} className="rounded-full px-6 py-2.5 text-sm font-extrabold" style={type === "exam" ? { background: "#2dd4bf", color: "#0B1220" } : { color: "#fff" }}>{tr.exam}</button>
                <button onClick={() => setType("course")} className="rounded-full px-6 py-2.5 text-sm font-extrabold" style={type === "course" ? { background: "#2dd4bf", color: "#0B1220" } : { color: "#fff" }}>{tr.course}</button>
              </div>
            )}
            {isAISoftware && (
              <div className="mt-8 inline-flex rounded-full px-5 py-2.5 text-sm font-extrabold text-[#0B1220]" style={{ background: "#2dd4bf" }}>🔴 {tr.live} - {tr.course}</div>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <Link href={`/tutorials/${category.slug}`} className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-200" style={{ background: "#10263A", border: "1px solid #334155" }}><span>←</span>{tr.back}</Link>
          {!isAISoftware && type === "course" && <p className="mt-6 text-center text-sm text-slate-300">{tr.fullDesc}</p>}

          <div className={`grid items-stretch gap-7 mt-10 ${isAISoftware ? "md:grid-cols-3" : type === "course" && !isAISoftware ? "md:grid-cols-1 max-w-xl mx-auto" : "md:grid-cols-2 lg:grid-cols-4"}`}>
            {packages.map((pkg: any) => (
              <div key={pkg.id} className="relative flex flex-col rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl" style={{ background: "linear-gradient(180deg, #132e44 0%, #10263A 100%)", border: pkg.popular ? "2px solid #2dd4bf" : "1px solid rgba(125,211,192,.2)", boxShadow: pkg.popular ? "0 20px 40px rgba(45,212,191,.15)" : "0 10px 30px rgba(0,0,0,.3)" }}>
                {pkg.popular && !isAISoftware && type === "exam" && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-extrabold text-[#0B1220]" style={{ background: "#2dd4bf" }}>{tr.popular}</span>}
                {pkg.popular && isAISoftware && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-extrabold text-[#0B1220]" style={{ background: "#2dd4bf" }}>{tr.popular}</span>}
                {!isAISoftware && type === "course" && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-extrabold text-amber-300" style={{ background: "#422006", border: "1px solid rgba(251,191,36,.5)" }}>{tr.upcoming}</span>}

                <div className="pb-5" style={{ borderBottom: "1px solid #1e293b" }}>
                  {isAISoftware && <span className="inline-block rounded-full px-3 py-1 text-xs font-extrabold text-red-300" style={{ background: "rgba(239,68,68,.15)", border: "1px solid rgba(239,68,68,.4)" }}>🔴 {tr.live}</span>}
                  <h3 className="mt-3 text-xl font-extrabold text-white">{pkg.name} - {pkg.duration}</h3>
                  <div className="mt-5 flex items-baseline gap-1">
                    {!isAISoftware && type === "course" ? (
                      <span className="text-2xl font-extrabold text-amber-300">{tr.upcoming}</span>
                    ) : (
                      <>
                        <span className="text-2xl font-bold text-[#2dd4bf]">৳</span>
                        <span className="text-4xl font-black tracking-tight text-white">{(pkg.price as number).toLocaleString("en-US")}</span>
                      </>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-medium text-slate-400">{pkg.duration} {tr.access}</p>
                  {isAISoftware && (
                    <>
                      <p className="mt-3 text-sm text-slate-300"><b className="text-white">{tr.schedule}:</b> {pkg.schedule}</p>
                      <p className="mt-1 text-sm text-slate-300"><b className="text-white">{tr.liveProject}:</b> {pkg.project}</p>
                    </>
                  )}
                </div>

                <div className="flex-1 py-6">
                  <p className="mb-4 text-sm font-bold text-white">{tr.included}</p>
                  <ul className="space-y-3 text-sm text-slate-300">
                    {pkg.features.map((f: string) => (
                      <li key={f} className="flex items-start gap-3"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[#0B1220]" style={{ background: "#2dd4bf" }}>✓</span><span className="leading-6">{f}</span></li>
                    ))}
                  </ul>
                </div>

                {!isAISoftware && type === "course" ? (
                  <span className="mt-auto block rounded-xl px-5 py-3.5 text-center text-sm font-extrabold text-amber-300" style={{ background: "rgba(251,191,36,.12)", border: "1px solid rgba(251,191,36,.4)" }}>{tr.upcoming}</span>
                ) : (
                  <button onClick={() => handleEnroll(pkg.id)} className="mt-auto block w-full rounded-xl px-5 py-3.5 text-center text-sm font-extrabold transition-all duration-300 hover:brightness-110 cursor-pointer" style={pkg.popular ? { background: "#2dd4bf", color: "#0B1220", boxShadow: "0 10px 20px rgba(45,212,191,.3)" } : { background: "rgba(45,212,191,.12)", color: "#2dd4bf", border: "1px solid rgba(45,212,191,.4)" }}>{tr.enroll} →</button>
                )}
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl p-6 text-center" style={{ background: "linear-gradient(135deg, #0B1220 0%, #10263A 100%)", border: "1px solid rgba(125,211,192,.2)" }}>
            <h3 className="font-extrabold text-white">{tr.ready}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">{isAISoftware ? tr.noRecorded : tr.readyDesc}</p>
            {!isAISoftware && <Link href="/free-exam" className="mt-4 inline-flex rounded-xl px-5 py-3 text-sm font-extrabold text-[#0B1220] hover:brightness-110" style={{ background: "#2dd4bf" }}>{tr.tryFree} →</Link>}
          </div>
        </section>
      </main>
    </div>
  );
}