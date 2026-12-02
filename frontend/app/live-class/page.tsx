
"use client";

import { useState } from "react";
import JitsiRoom from "@/components/JitsiRoom";

export default function LiveClassPage() {
  const [isLive, setIsLive] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
      {!isLive ? (
        <div className="px-6 text-center">
          <div className="mb-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-cyan-500/10 ring-1 ring-cyan-400/30">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-10 w-10 text-cyan-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 10l4.5-3a1 1 0 011.5.8v8.4a1 1 0 01-1.5.8L15 14M4 7h11v10H4a2 2 0 01-2-2V9a2 2 0 012-2z"
                />
              </svg>
            </div>
          </div>

          <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
            Mr Exam Mentor Mainul
          </h1>

          <p className="mb-8 text-gray-400">
            Welcome to your virtual classroom.
            <br />
            Join your live class and start learning.
          </p>

          <button
            type="button"
            onClick={() => setIsLive(true)}
            className="rounded-xl bg-cyan-500 px-8 py-3 font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400"
          >
            Join Live Class
          </button>

          <p className="mt-5 text-xs text-slate-500">
            Powered by Jitsi Meet
          </p>
        </div>
      ) : (
        <JitsiRoom
          roomName="mentor-mainul-class-001"
          displayName="Student Name"
          isTeacher={false}
          onClose={() => setIsLive(false)}
        />
      )}
    </main>
  );
}
