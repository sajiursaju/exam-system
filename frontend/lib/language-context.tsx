"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Lang = "en" | "bn";

type Dict = Record<string, string>;

const en: Dict = {
  // Nav
  home: "Home",
  features: "Features",
  onlineExams: "Online Exams",
  courses: "Courses",
  pricing: "Pricing",
  ourStudents: "Our Students",
  faq: "FAQ",
  books: "Books",
  cart: "Cart",
  admin: "Admin",
  // Hero
  heroBadge: "BANK JOB PREPARATION",
  heroTitle1: "Your Bank Job",
  heroTitle2: "Journey Starts Here.",
  heroDesc: "Prepare for bank job exams with math, English, GK and model tests made for real exam pattern.",
  heroCardTitle: "Free Demo Exam + Instant Result",
  heroCardDesc: "Practice with timed exams, instant results, and detailed performance analytics.",
  heroTrusted: "Trusted by 50000+ students every day.",
  heroBtn1: "Test Your Base - FREE Exam",
  heroBtn2: "Explore Courses",
  heroBtn3: "Browse Books",
  heroBtn4: "Take Free Demo Exam",
  heroBottom: "Empowering students to conquer every exam",
  loading: "Loading...",
  // Common
  langEn: "EN",
  langBn: "বা",
};

const bn: Dict = {
  home: "হোম",
  features: "ফিচার",
  onlineExams: "অনলাইন পরীক্ষা",
  courses: "কোর্স",
  pricing: "মূল্য",
  ourStudents: "আমাদের শিক্ষার্থী",
  faq: "প্রশ্নোত্তর",
  books: "বই",
  cart: "কার্ট",
  admin: "অ্যাডমিন",
  heroBadge: "ব্যাংক জব প্রস্তুতি",
  heroTitle1: "আপনার ব্যাংক জব",
  heroTitle2: "যাত্রা এখান থেকে শুরু।",
  heroDesc: "গণিত, ইংরেজি, সাধারণ জ্ঞান এবং মডেল টেস্ট দিয়ে ব্যাংক জব পরীক্ষার জন্য প্রস্তুতি নিন।",
  heroCardTitle: "ফ্রি ডেমো পরীক্ষা + তাৎক্ষণিক রেজাল্ট",
  heroCardDesc: "টাইমড পরীক্ষা, তাৎক্ষণিক রেজাল্ট এবং বিস্তারিত পারফরম্যান্স অ্যানালাইসিস দিয়ে অনুশীলন করুন।",
  heroTrusted: "প্রতিদিন ৫০০০০+ শিক্ষার্থীর আস্থা।",
  heroBtn1: "নিজেকে যাচাই করুন - ফ্রি পরীক্ষা",
  heroBtn2: "কোর্স দেখুন",
  heroBtn3: "বই দেখুন",
  heroBtn4: "ফ্রি ডেমো পরীক্ষা দিন",
  heroBottom: "প্রতিটি পরীক্ষায় জয়ী হতে শিক্ষার্থীদের ক্ষমতায়ন",
  loading: "লোড হচ্ছে...",
  langEn: "EN",
  langBn: "বা",
};

type LangContextType = {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (key: string) => string;
};

const LangContext = createContext<LangContextType>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  t: (k: string) => en[k] || k,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("mrexam-lang") as Lang | null;
    if (saved === "en" || saved === "bn") setLang(saved);
  }, []);

  const changeLang = (l: Lang) => {
    setLang(l);
    localStorage.setItem("mrexam-lang", l);
  };

  const toggleLang = () => changeLang(lang === "en" ? "bn" : "en");

  // ✅ FIX: Fallback to English, never return empty
  const t = (key: string): string => {
    const dict = lang === "bn" ? bn : en;
    if (dict[key]) return dict[key];
    if (en[key]) return en[key]; // Bangla missing -> show English
    return key; // Key missing in both -> show key name, not empty
  };

  return (
    <LangContext.Provider value={{ lang, setLang: changeLang, toggleLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}