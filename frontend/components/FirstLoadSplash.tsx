"use client";
import { useEffect, useState } from "react";

export default function FirstLoadSplash() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const alreadyShown = sessionStorage.getItem("splash-shown");
    if (alreadyShown) {
      setShow(false);
      return;
    }

    const hide = () => {
      setTimeout(() => {
        setShow(false);
        sessionStorage.setItem("splash-shown", "yes");
      }, 1500);
    };

    if (document.readyState === "complete") {
      hide();
    } else {
      window.addEventListener("load", hide);
      return () => window.removeEventListener("load", hide);
    }
  }, []);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#0f2f3d]">
      {/* TOMAR EI ICON TA */}
      <img
        src="/app-icon.png"
        alt="MR Exam Mentor"
        className="h-28 w-28 animate-pulse rounded- object-contain shadow-2xl"
      />
      <h1 className="mt-5 text-2xl font-bold text-white">MR Exam Mentor</h1>

      <div className="mt-6 h-9 w-9 animate-spin rounded-full border-4 border-white/20 border-t-white"></div>
    </div>
  );
}