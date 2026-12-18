"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { User } from "@/lib/types";
import ProfileForm from "@/components/ProfileForm";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api<{ user: User }>("/profile/me")
      .then(({ user }) => {
        if (!alive) return;
        if (user.role !== "STUDENT") { router.replace("/admin/dashboard"); return; }
        setUser(user);
      })
      .catch((e) => {
        if (!alive) return;
        if (e instanceof ApiError && e.status === 401) router.replace("/login");
        else setError("Could not load your profile.");
      });
    return () => { alive = false; };
  }, [router]);

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
    : "ST";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F3F5F7]">
      <div className="mx-auto max-w-4xl px-4 py-6">
        <Link href="/student/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-[#0E5A5F] hover:underline">
          ← Back to Dashboard
        </Link>

        <div className="relative mt-5 overflow-hidden rounded-3xl p-5 shadow-xl sm:p-8" style={{ background: "linear-gradient(135deg,#0B1220 0%,#10263A 55%,#0E5A5F 100%)" }}>
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#2dd4bf]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-white/5 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative w-fit shrink-0">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-[#2dd4bf] text-3xl font-black text-[#0B1220] shadow-lg ring-4 ring-white/20">
                {initials}
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400 text-xs ring-4 ring-[#0B1220]">✓</span>
            </div>

            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2dd4bf]/40 bg-[#2dd4bf]/10 px-3 py-1 text- font-bold tracking-widest text-[#7DD3C0]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2dd4bf]" /> STUDENT PROFILE
              </span>
              <h1 className="mt-2 break-words text-2xl font-black text-white sm:text-3xl">
                {user ? user.name : "Loading..."}
              </h1>
              <p className="mt-1 break-all text-sm text-slate-300">{user?.email || ""}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="max-w-full break-words rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-200">🏫 {user?.institute || "No institute"}</span>
                <span className="max-w-full break-words rounded-lg bg-[#2dd4bf]/15 px-3 py-1.5 text-xs font-semibold text-[#7DD3C0]">🎯 Target: {user?.targetExam || "Not set"}</span>
                <span className="max-w-full break-words rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-200">📞 {user?.phone || "No phone"}</span>
              </div>
            </div>

            <div className="flex w-full shrink-0 gap-2 sm:w-auto sm:flex-col lg:flex-row">
              <Link href="/student/dashboard" className="flex-1 rounded-xl bg-[#2dd4bf] px-4 py-2.5 text-center text-sm font-extrabold text-[#0B1220] shadow-lg hover:bg-[#7DD3C0] sm:flex-none">📊 Dashboard</Link>
              <Link href="/student/my-books" className="flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-center text-sm font-extrabold text-white hover:bg-white/20 sm:flex-none">📚 My Books</Link>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm sm:p-4">
            <p className="text-2xl">👤</p>
            <p className="mt-1 text- font-bold text-slate-500 sm:text-xs">ACCOUNT</p>
            <p className="break-words text-sm font-extrabold text-slate-900">Student</p>
          </div>
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm sm:p-4">
            <p className="text-2xl">🎯</p>
            <p className="mt-1 text- font-bold text-slate-500 sm:text-xs">TARGET</p>
            <p className="break-words text-sm font-extrabold text-slate-900">{user?.targetExam || "Not set"}</p>
          </div>
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm sm:p-4">
            <p className="text-2xl">✅</p>
            <p className="mt-1 text- font-bold text-slate-500 sm:text-xs">STATUS</p>
            <p className="break-words text-sm font-extrabold text-emerald-600">Active</p>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-black text-slate-900">✏ Edit Profile</h2>
            <span className="text-xs font-medium text-slate-500">Keep your info updated for results & books</span>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</div>
          )}

          {!user && !error && (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-[#0E5A5F]" />
              <p className="mt-3 text-sm text-slate-500">Loading your profile...</p>
            </div>
          )}

          {user && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="h-1 w-full bg-gradient-to-r from-[#0E5A5F] to-[#2dd4bf]" />
              <div className="p-4 sm:p-6">
                <ProfileForm user={user} onSaved={setUser} />
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="mt-10 bg-[#0B1220] text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
          <div className="min-w-0">
            <p className="text-lg font-black">Mr Exam Mentor <span className="text-[#2dd4bf]">Mainul</span></p>
            <p className="mt-2 text-sm leading-6 text-slate-400">Exam - Books - Live Class. Learn. Practice. Succeed.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/books" className="rounded-full bg-[#2dd4bf] px-4 py-2 text-xs font-bold text-[#0B1220]">📚 Books</Link>
              <Link href="/online-exams" className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-white">📝 Exams</Link>
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-widest text-[#7DD3C0]">GET IN TOUCH</p>
            <p className="mt-3 text-sm text-slate-300">📞 01737-542619</p>
            <p className="mt-1 break-all text-sm text-slate-300">✉ support@mrexammentor.com</p>
            <p className="mt-1 text-sm text-slate-300">📍 Dhaka, Bangladesh</p>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-widest text-[#7DD3C0]">FOLLOW ME</p>
            <div className="mt-3 flex gap-2">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-lg hover:bg-[#2dd4bf] hover:text-[#0B1220]">f</a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-lg hover:bg-[#2dd4bf] hover:text-[#0B1220]">▶</a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-lg hover:bg-[#2dd4bf] hover:text-[#0B1220]">◎</a>
            </div>
            <p className="mt-3 text-sm text-slate-400">Quick links: <Link href="/student/dashboard" className="text-white underline">Dashboard</Link> • <Link href="/student/my-books" className="text-white underline">My Books</Link></p>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-slate-400">
          Developed by <a href="https://sajiur.vercel.app" target="_blank" rel="noreferrer" className="font-bold text-[#7DD3C0]">Sajiur Rahman</a>
        </div>
      </footer>
    </div>
  );
}