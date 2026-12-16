"use client";

import Link from "next/link";

type Feature = {
  icon: string;
  title: string;
  description: string;
  buttonLabel: string;
  href: string;
};

const features: Feature[] = [
  {
    icon: "📝",
    title: "Online Exams",
    description:
      "Take timed MCQ, true/false and short-answer exams with a live timer, auto-submit and a question navigator.",
    buttonLabel: "See Online Exams",
    href: "/student/all-exams",
  },
  {
    icon: "🎬",
    title: "Video Courses",
    description:
      "Subject-wise video classes for Class 9-12, English, Admission, Nursing and job preparation, with a full syllabus for every course.",
    buttonLabel: "Browse Courses",
    href: "/free-exam",
  },
  {
    icon: "🔤",
    title: "English (Basic to Advance)",
    description:
      "Learn English step by step: grammar, vocabulary, reading, writing and spoken English, from the basics to advanced level.",
    buttonLabel: "View English Course",
    href: "/free-exam/english",
  },
  {
    icon: "🎯",
    title: "Admission Preparation",
    description:
      "University and college admission test preparation with subject-wise classes and model tests.",
    buttonLabel: "View Admission Course",
    href: "/free-exam/admission",
  },
  {
    icon: "🩺",
    title: "Nursing Preparation",
    description:
      "Nursing admission and recruitment preparation covering science subjects and core nursing topics.",
    buttonLabel: "View Nursing Course",
    href: "/free-exam/nursing",
  },
  {
    icon: "🏛",
    title: "BCS & Govt Job Prep",
    description:
      "BCS, Bank, Niyogon and Primary Teacher preparation with syllabus-wise classes and model tests.",
    buttonLabel: "View Job Courses",
    href: "/free-exam/bcs",
  },
  {
    icon: "💼",
    title: "All Job Preparation",
    description:
      "One complete course covering every major government and private job exam, from Bangla and English to ICT and reasoning.",
    buttonLabel: "View All Job Course",
    href: "/free-exam/all-job-preparation",
  },
  {
    icon: "🚢",
    title: "Marine Engineering",
    description:
      "Marine Engineering preparation covering technical subjects, navigation, ship operations and recruitment exams for Bangladesh marine sector jobs.",
    buttonLabel: "View Marine Course",
    href: "/free-exam",
  },
  {
    icon: "📊",
    title: "Result Analytics",
    description:
      "See your score, correct and wrong answers, and track your progress after every exam.",
    buttonLabel: "Try an Exam",
    href: "/student/all-exams",
  },
  {
    icon: "🛡",
    title: "Secure Exam Screen",
    description:
      "Tab-switch warning and question randomization help keep every exam fair.",
    buttonLabel: "Learn More",
    href: "/free-exam",
  },
  {
    icon: "👨🏫",
    title: "Teacher & Student Dashboards",
    description:
      "Teachers manage exams and students. Students see their courses, results and profile in one place.",
    buttonLabel: "Login",
    href: "/login",
  },
  {
    icon: "💳",
    title: "Easy Packages",
    description:
      "Pick a Basic, Standard or Premium package for any course and enroll in a few clicks.",
    buttonLabel: "See Pricing",
    href: "/free-exam",
  },
  {
    icon: "📱",
    title: "Works on Mobile",
    description:
      "Study and take exams from your phone, tablet or computer, whenever you want.",
    buttonLabel: "Start Free Exam",
    href: "/free-exam",
  },
];

export default function FeaturesPage() {
  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "0 0 32px", background: "#0B1220" }}>
      <main className="min-h-screen" style={{ background: "#0B1220" }}>

        {/* HERO SECTION */}
        <section
          className="relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, #0B1220 0%, #10263A 50%, #0d5c5c 100%)",
            borderBottom: "1px solid rgba(125,211,192,.25)",
          }}
        >
          <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-teal-300 opacity-[0.08]" />
          <div className="pointer-events-none absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-cyan-300 opacity-[0.06]" />

          <div className="relative mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:py-24">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
              <span className="h-2 w-2 rounded-full bg-[#2dd4bf]" />
              Everything You Need
            </span>

            <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">
              Powerful Features for{" "}
              <span className="text-[#2dd4bf]">
                Smarter Learning
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              Everything you need to study, practice and prepare for your next exam.
              Explore our learning tools, online examinations and preparation programs.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/free-exam"
                className="inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-extrabold text-[#0B1220] shadow-lg transition-all duration-200 hover:-translate-y-1"
                style={{ background: "#2dd4bf" }}
              >
                Explore Courses
                <span>→</span>
              </Link>

              <Link
                href="/student/all-exams"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/10 px-7 py-3.5 text-sm font-extrabold text-white transition-all duration-200 hover:bg-white/20"
              >
                Take an Exam
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-2">
              <span className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-200">10 Categories</span>
              <span className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-200">1st Exam Free</span>
              <span className="rounded-lg border border-teal-300/20 bg-teal-300/10 px-3 py-1.5 text-xs font-semibold text-teal-200">Instant Result + SMS</span>
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">

          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2dd4bf]">
              Our Platform
            </p>

            <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">
              Everything in One Place
            </h2>

            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
              Discover the tools and resources designed to make your preparation
              easier, more effective and more organized.
            </p>

            <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-[#2dd4bf]" />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {features.map((f, index) => (
              <div
                key={f.title}
                className="group relative flex flex-col overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-2"
                style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}
              >
                <div
                  className="absolute left-0 top-0 h-1 w-full origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
                  style={{
                    background:
                      "linear-gradient(90deg, #0d5c5c, #2dd4bf)",
                  }}
                />

                <div className="flex items-start justify-between">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B1220] text-4xl transition-all duration-300 group-hover:scale-110" style={{ border: "1px solid rgba(125,211,192,.2)" }}>
                    {f.icon}
                  </div>

                  <span className="text-xs font-bold tracking-widest text-slate-500">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h2 className="mt-5 text-lg font-extrabold leading-snug text-white transition-colors group-hover:text-[#2dd4bf]">
                  {f.title}
                </h2>

                <p className="mt-3 flex-1 text-sm leading-7 text-slate-400">
                  {f.description}
                </p>

                <Link
                  href={f.href}
                  className="mt-6 inline-flex items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm font-extrabold text-[#2dd4bf] transition-all duration-200 hover:bg-[#2dd4bf] hover:text-[#0B1220]"
                  style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)" }}
                >
                  {f.buttonLabel}

                  <span className="text-base transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* BOTTOM CALL TO ACTION */}
        <section className="px-4 pb-16 sm:px-6 sm:pb-20">
          <div
            className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl px-6 py-12 text-center shadow-xl sm:px-12 sm:py-16"
            style={{
              background:
                "linear-gradient(135deg, #0B1220 0%, #10263A 50%, #0d5c5c 100%)",
              border: "1px solid rgba(125,211,192,.25)",
            }}
          >
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-teal-300 opacity-10" />
            <div className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-cyan-300 opacity-10" />

            <div className="relative">
              <span className="text-4xl">🎓</span>

              <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-black text-white sm:text-4xl">
                Ready to Start Learning?
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                Choose a course and start your preparation today.
                First exam is free - just sign up, no payment needed.
              </p>

              <Link
                href="/free-exam"
                className="mt-8 inline-flex items-center justify-center gap-3 rounded-xl px-8 py-3.5 text-sm font-extrabold text-[#0B1220] shadow-lg transition-all duration-200 hover:-translate-y-1"
                style={{ background: "#2dd4bf" }}
              >
                🎓 Explore Courses
                <span>→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}