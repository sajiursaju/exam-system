"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const CATEGORIES = [
  { label: "Class 9-10", slug: "class-9-10", emoji: "📚" },
  { label: "HSC 11-12", slug: "hsc-11-12", emoji: "🎓" },
  { label: "English", slug: "english", emoji: "🇬🇧" },
  { label: "Admission", slug: "admission", emoji: "🏫" },
  { label: "Nursing", slug: "nursing", emoji: "🩺" },
  { label: "Primary Teacher", slug: "primary-teacher", emoji: "👩‍🏫" },
  { label: "BCS", slug: "bcs", emoji: "🏛️" },
  { label: "Bank Job", slug: "bank-job", emoji: "🏦" },
  { label: "Niyogon", slug: "niyogon", emoji: "📋" },
  { label: "All Job Prep", slug: "all-job-prep", emoji: "💼" },
  { label: "Marine Engineering", slug: "marine-engineering", emoji: "⚓" },
  { label: "AI & Software Development", slug: "ai-software-development", emoji: "🤖" },
];

export default function FreeExamModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [selected, setSelected] = useState("");

  if (!open) return null;

  function handleStart() {
    if (!selected) return;
    onClose();
    // If not logged in, your Auth / signup page will handle it.
    // After signup, redirect to free exam of that category.
    // Change /signup to your real signup route if different
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.push(`/signup?next=/free-exam/${selected}`);
    } else {
      router.push(`/free-exam/${selected}`);
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl bg-[#10263A] p-6 shadow-2xl border border-teal-500/30" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#7DD3C0]">🎯 FREE EXAM</p>
            <h3 className="mt-1 text-xl font-black text-white">Test Your Base First</h3>
            <p className="mt-1 text-sm text-slate-300">তোমার বেস কতটা strong? ১টা ফ্রি পরীক্ষা দিয়েই বুঝে যাও।</p>
            <p className="mt-1 text-sm text-slate-400">Choose 1 category - we will give you 1 FREE exam for that category.</p>
          </div>
          <button onClick={onClose} className="rounded-full bg-white/10 px-3 py-1 text-white">X</button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.slug}
              onClick={() => setSelected(c.slug)}
              className={`rounded-xl border px-3 py-3 text-left text-sm font-semibold transition ${
                selected === c.slug
                  ? "border-[#2dd4bf] bg-[#2dd4bf] text-[#0B1220]"
                  : "border-white/10 bg-white/5 text-white hover:border-[#2dd4bf]/50"
              }`}
            >
              <span className="mr-2">{c.emoji}</span> {c.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleStart}
          disabled={!selected}
          className="mt-5 w-full rounded-full bg-[#2dd4bf] py-3 text-sm font-black text-[#0B1220] disabled:opacity-40"
        >
          {selected ? `Start FREE Exam - ${CATEGORIES.find(c => c.slug === selected)?.label} →` : "Select a Category First"}
        </button>
        <p className="mt-2 text-center text-xs text-slate-400">No payment. Signup only - 2 min.</p>
      </div>
    </div>
  );
}