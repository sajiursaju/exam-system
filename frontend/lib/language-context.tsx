"use client";
import { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en" | "bn";

const dict = {
  en: {
    langBtn: "বা",
    menu: "Menu",
    cart: "Cart",
    exploreCourses: "Explore Courses",
    browseBooks: "Browse Books",
    demoExam: "Take Free Demo Exam",
    heroBadge: "NURSING ENTRANCE PREPARATION",
    heroTitle: "Your Nursing",
    heroHighlight: "Career Starts Here.",
    heroDesc: "Prepare for nursing entrance examinations with comprehensive MCQs, realistic mock tests, and performance tracking.",
    heroCardTitle: "Free Demo Exam + Instant Result",
    heroCardDesc: "Practice with timed exams, instant results, and detailed performance analytics.",
    trusted: "Trusted by 50000+ students every day.",
    caption: "Empowering students to conquer every exam",
  },
  bn: {
    langBtn: "EN",
    menu: "মেনু",
    cart: "কার্ট",
    exploreCourses: "কোর্সসমূহ দেখুন",
    browseBooks: "বইসমূহ দেখুন",
    demoExam: "বিনামূল্যে ডেমো পরীক্ষা দিন",
    heroBadge: "নার্সিং ভর্তি পরীক্ষার প্রস্তুতি",
    heroTitle: "আপনার নার্সিং",
    heroHighlight: "ক্যারিয়ার শুরু হোক এখান থেকে।",
    heroDesc: "সাজানো এমসিকিউ, বাস্তবসম্মত মডেল টেস্ট আর ফলাফলের বিশ্লেষণ দিয়ে নার্সিং ভর্তি পরীক্ষার পূর্ণ প্রস্তুতি নিন।",
    heroCardTitle: "বিনামূল্যে ডেমো পরীক্ষা + সঙ্গে সঙ্গে ফলাফল",
    heroCardDesc: "নির্দিষ্ট সময়ের মধ্যে পরীক্ষা দিন, সঙ্গে সঙ্গে ফলাফল দেখুন এবং বিস্তারিত বিশ্লেষণ পান।",
    trusted: "প্রতিদিন ৫০,০০০-এর বেশি শিক্ষার্থীর আস্থার ঠিকানা।",
    caption: "প্রতিটি পরীক্ষায় সফল হতে শিক্ষার্থীদের পাশে",
  },
};

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: typeof dict.en }>({
  lang: "en",
  setLang: () => {},
  t: dict.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // DEFAULT IS ENGLISH - we will work on Bangla later, so site opens in English
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("site-lang") as Lang | null;
    if (saved === "bn" || saved === "en") setLang(saved);
  }, []);
  const change = (l: Lang) => {
    setLang(l);
    localStorage.setItem("site-lang", l);
  };
  return <Ctx.Provider value={{ lang, setLang: change, t: dict[lang] }}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx);
}