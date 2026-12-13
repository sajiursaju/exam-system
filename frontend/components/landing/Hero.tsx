"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/language-context";

type Slide = {
  badge: string;
  title: string;
  highlight: string;
  desc: string;
  cta: string;
  ctaLabel: string;
  bg: string;
  accent: string;
  type: "bcs" | "school" | "nursing" | "jobs";
  image: string;
};

const slidesEn: Slide[] = [
  { badge: "BCS & GOVERNMENT JOB PREPARATION", title: "Crack the BCS", highlight: "With Smart Practice.", desc: "Prepare for BCS preliminary and written with topic-wise MCQs, model tests, and performance tracking.", cta: "/courses", ctaLabel: "Explore Courses", bg: "#083b46", accent: "#5eead4", type: "bcs", image: "/hero-common.png" },
  { badge: "NURSING ENTRANCE PREPARATION", title: "Your Nursing", highlight: "Career Starts Here.", desc: "Prepare for nursing entrance examinations with comprehensive MCQs, realistic mock tests, and performance tracking.", cta: "/courses", ctaLabel: "Explore Courses", bg: "#083b46", accent: "#7dd3fc", type: "nursing", image: "/hero-common.png" },
  { badge: "BANK JOB PREPARATION", title: "Your Bank Job", highlight: "Journey Starts Here.", desc: "Prepare for bank job exams with math, English, GK and model tests made for real exam pattern.", cta: "/courses", ctaLabel: "Explore Courses", bg: "#083b46", accent: "#fbbf24", type: "jobs", image: "/hero-common.png" },
  { badge: "ADMISSION PREPARATION", title: "Get Your Dream", highlight: "University Seat.", desc: "Prepare for university admission with chapter-wise questions, previous year questions, and mock tests.", cta: "/courses", ctaLabel: "Explore Courses", bg: "#083b46", accent: "#a7f3d0", type: "school", image: "/hero-common.png" },
];

const slidesBn: Slide[] = [
  { badge: "বিসিএস ও সরকারি চাকরি প্রস্তুতি", title: "বিসিএস ক্র্যাক করুন", highlight: "স্মার্ট প্র্যাকটিস দিয়ে।", desc: "টপিক-ভিত্তিক MCQ, মডেল টেস্ট এবং পারফরম্যান্স ট্র্যাকিং দিয়ে বিসিএস প্রিলি ও লিখিত প্রস্তুতি নিন।", cta: "/courses", ctaLabel: "কোর্স দেখুন", bg: "#083b46", accent: "#5eead4", type: "bcs", image: "/hero-common.png" },
  { badge: "নার্সিং ভর্তি প্রস্তুতি", title: "আপনার নার্সিং", highlight: "ক্যারিয়ার এখান থেকে শুরু।", desc: "ব্যাপক MCQ, বাস্তব মক টেস্ট এবং পারফরম্যান্স ট্র্যাকিং দিয়ে নার্সিং ভর্তি পরীক্ষার প্রস্তুতি নিন।", cta: "/courses", ctaLabel: "কোর্স দেখুন", bg: "#083b46", accent: "#7dd3fc", type: "nursing", image: "/hero-common.png" },
  { badge: "ব্যাংক চাকরি প্রস্তুতি", title: "আপনার ব্যাংক চাকরি", highlight: "যাত্রা এখান থেকে শুরু।", desc: "গণিত, ইংরেজি, সাধারণ জ্ঞান এবং মডেল টেস্ট দিয়ে ব্যাংক চাকরির পরীক্ষার প্রস্তুতি নিন।", cta: "/courses", ctaLabel: "কোর্স দেখুন", bg: "#083b46", accent: "#fbbf24", type: "jobs", image: "/hero-common.png" },
  { badge: "ভর্তি প্রস্তুতি", title: "আপনার স্বপ্নের", highlight: "বিশ্ববিদ্যালয় সিট।", desc: "অধ্যায়-ভিত্তিক প্রশ্ন, বিগত বছরের প্রশ্ন এবং মক টেস্ট দিয়ে বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি নিন।", cta: "/courses", ctaLabel: "কোর্স দেখুন", bg: "#083b46", accent: "#a7f3d0", type: "school", image: "/hero-common.png" },
];

export default function Hero() {
  const { lang, t } = useLang();
  const slides = lang === "bn" ? slidesBn : slidesEn;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = slides[current];

  useEffect(() => {
    if (paused) return;
    const tm = setInterval(() => setCurrent((c) => (c + 1) % slides.length), 5000);
    return () => clearInterval(tm);
  }, [paused, slides.length]);

  return (
    <section className="hero-section" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="hero-inner">
        <div className="hero-content">
          <div className="hero-eyebrow"><span className="eyebrow-dot" />{slide.badge}</div>
          <h1 className="hero-title">{slide.title}<br /><span className="hero-title-shine">{slide.highlight}</span></h1>
          <p className="hero-desc">{slide.desc}</p>
          <div className="hero-info">
            <div className="hero-info-title">{t.heroCardTitle}</div>
            <div className="hero-info-text">{t.heroCardDesc}</div>
          </div>
          <div className="hero-trusted">{t.trusted}</div>
          <div className="hero-buttons">
            <Link href="/courses" className="hero-btn hero-btn-primary">{t.exploreCourses}</Link>
            <Link href="/books" className="hero-btn hero-btn-white">{t.browseBooks}</Link>
            <Link href="/demo-exam" className="hero-btn hero-btn-glass">{t.demoExam}</Link>
          </div>
          <div className="hero-bottom">
            <div className="hero-dots">
              {slides.map((item, index) => (
                <button key={item.type} type="button" onClick={() => setCurrent(index)} className={`hero-dot ${current === index ? "active" : ""}`} aria-label={item.type} />
              ))}
            </div>
            <div className="hero-count">0{current + 1} / 0{slides.length}</div>
            <div className="hero-arrows">
              <button type="button" onClick={() => setCurrent((current - 1 + slides.length) % slides.length)}>‹</button>
              <button type="button" onClick={() => setCurrent((current + 1) % slides.length)}>›</button>
            </div>
          </div>
          <div className="hero-caption">Learn. Practice. Succeed.</div>
          <div className="hero-caption2">{t.caption}</div>
        </div>
        <div className="hero-visual">
          <img key={slide.type} src={slide.image} alt={slide.title} className="hero-img" />
        </div>
      </div>
      <style jsx>{`
        .hero-section{background:linear-gradient(100deg,#083b46 0%,#0e5a5f 45%,#1a7a8a 100%);color:#fff;overflow:hidden}
        .hero-inner{max-width:1200px;margin:0 auto;padding:32px 24px;display:grid;grid-template-columns:1.1fr .9fr;gap:24px;align-items:center;min-height:440px}
        .hero-eyebrow{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);padding:6px 12px;border-radius:999px;font-size:11px;letter-spacing:1.5px;font-weight:700}
        .eyebrow-dot{width:8px;height:8px;border-radius:50%;background:#5eead4;flex-shrink:0}
        .hero-title{font-size:48px;line-height:1.05;font-weight:800;margin:18px 0 12px}
        .hero-title-shine{background:linear-gradient(100deg,#7dd3fc,#fff 45%,#7dd3fc);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 3s linear infinite}
        @keyframes shine{0%{background-position:200% 0}100%{background-position:-200% 0}}
        .hero-desc{color:rgba(255,255,255,.85);max-width:520px;line-height:1.6;margin:0}
        .hero-info{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-left:3px solid #5eead4;border-radius:10px;padding:12px 14px;margin:18px 0 10px;max-width:520px}
        .hero-info-title{font-weight:700;font-size:14px}.hero-info-text{font-size:13px;color:rgba(255,255,255,.75);margin-top:3px}
        .hero-trusted{font-size:13px;color:rgba(255,255,255,.8);margin:10px 0 16px}
        .hero-buttons{display:flex;gap:10px;flex-wrap:wrap}
        .hero-btn{display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0 18px;border-radius:999px;font-size:14px;font-weight:700;text-decoration:none;white-space:nowrap}
        .hero-btn-primary{background:linear-gradient(90deg,#2dd4bf,#38bdf8);color:#062a2e}
        .hero-btn-white{background:#fff;color:#101828}
        .hero-btn-glass{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.45);color:#fff}
        .hero-bottom{display:flex;align-items:center;gap:14px;margin-top:18px}
        .hero-dots{display:flex;gap:8px;align-items:center}
        .hero-dot{width:9px;height:9px;padding:0;border:0;border-radius:20px;background:rgba(255,255,255,.35);cursor:pointer;transition:width .3s ease}
        .hero-dot.active{width:32px;background:#a7f3d0}
        .hero-count{font-size:13px;font-weight:700}
        .hero-arrows{display:flex;gap:8px;margin-left:8px}
        .hero-arrows button{width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;cursor:pointer;font-size:18px;line-height:1}
        .hero-caption{margin-top:14px;font-size:13px;font-weight:700}
        .hero-caption2{margin-top:6px;font-size:12px;color:rgba(255,255,255,.65)}
        .hero-visual{display:flex;align-items:flex-end;justify-content:flex-end;min-height:360px}
        .hero-img{width:100%;max-width:420px;height:auto;max-height:400px;object-fit:contain;display:block}
        @media(max-width:768px){
          .hero-inner{grid-template-columns:1fr;padding:20px 16px 12px;min-height:0;gap:0}
          .hero-title{font-size:34px;margin:14px 0 10px}
          .hero-visual{min-height:0;justify-content:center;margin-top:10px}
          .hero-img{max-width:300px;max-height:280px;margin:0 auto}
          .hero-buttons{flex-wrap:nowrap;gap:6px}
          .hero-btn{flex:1;height:40px;padding:0 8px;font-size:12px}
        }
      `}</style>
    </section>
  );
}