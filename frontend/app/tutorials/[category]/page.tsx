"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { getCategory } from "@/lib/tutorialData";
import { useLang } from "@/lib/language-context";

const TEXT = {
  en: {
    back: "All categories",
    total: "Total marks",
    syllabus: "Syllabus (Subject wise)",
    marks: "marks",
    buy: "Buy Course",
  },
  bn: {
    back: "সব ক্যাটাগরি",
    total: "মোট নম্বর",
    syllabus: "সিলেবাস (বিষয় অনুযায়ী)",
    marks: "নম্বর",
    buy: "কোর্স কিনুন",
  },
};

export default function SyllabusPage() {
  const { lang } = useLang();
  const tr = TEXT[lang === "bn" ? "bn" : "en"];
  const params = useParams();
  const slug = params.category as string;

  const category = getCategory(slug);

  if (!category) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: "#0B1220" }}>
        <p className="text-white">Not Found</p>
      </div>
    );
  }

  const totalMarks = category.subjects.reduce((sum, s) => sum + (s.marks ?? 0), 0);

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "0 0 32px", background: "#0B1220" }}>
      <main className="mx-auto max-w-5xl px-4 py-10" style={{ background: "#0B1220" }}>
        <Link href="/tutorials" className="text-sm font-bold text-[#2dd4bf] hover:underline">
          ← {tr.back}
        </Link>

        {/* Header + Buy button */}
        <div className="mt-4 flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between" style={{ background: "linear-gradient(135deg, #0B1220 0%, #10263A 50%, #0d5c5c 100%)", border: "1px solid rgba(125,211,192,.25)" }}>
          <div>
            <div className="text-4xl">{category.icon}</div>
            <h1 className="mt-2 text-3xl font-black text-white">
              {lang === "bn" ? category.nameBn : category.name}
            </h1>
            <p className="mt-1 text-sm font-bold text-[#2dd4bf]">{lang === "bn" ? category.name : category.nameBn}</p>
            <p className="mt-2 text-sm text-slate-300">{category.description}</p>
            {totalMarks > 0 && (
              <p className="mt-2 text-sm font-bold text-white">
                {tr.total}: {totalMarks}
              </p>
            )}
          </div>
          {/* Encode fixed - Buy button */}
          <Link
            href={`/tutorials/${category.slug}/packages`}
            className="shrink-0 rounded-xl px-8 py-3 text-center text-lg font-extrabold text-[#0B1220] transition hover:brightness-110"
            style={{ background: "#2dd4bf", boxShadow: "0 10px 20px rgba(45,212,191,.3)" }}
          >
            🛒 {tr.buy}
          </Link>
        </div>

        {/* Syllabus */}
        <h2 className="mt-10 text-2xl font-black text-white">
          {tr.syllabus}
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {category.subjects.map((subject) => (
            <div
              key={subject.name}
              className="rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1"
              style={{ background: "#10263A", border: "1px solid rgba(125,211,192,.2)" }}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-extrabold text-white">{subject.name}</h3>
                {subject.marks && (
                  <span className="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold text-[#0B1220]" style={{ background: "#2dd4bf" }}>
                    {subject.marks} {tr.marks}
                  </span>
                )}
              </div>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-300">
                {subject.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Buy button */}
        <div className="mt-10 text-center">
          <Link
            href={`/tutorials/${category.slug}/packages`}
            className="inline-block rounded-xl px-10 py-3 text-lg font-extrabold text-[#0B1220] transition hover:brightness-110"
            style={{ background: "#2dd4bf", boxShadow: "0 10px 20px rgba(45,212,191,.3)" }}
          >
            🛒 {tr.buy}
          </Link>
        </div>
      </main>
    </div>
  );
}