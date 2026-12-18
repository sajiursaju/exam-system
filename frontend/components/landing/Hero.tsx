"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/language-context";

const FREE_CATEGORIES = [
  { label: "SSC (9-10)", slug: "class-9-10", emoji: "📚" },
  { label: "HSC (11-12)", slug: "hsc-11-12", emoji: "🎓" },
  { label: "English", slug: "english", emoji: "🇬🇧" },
  { label: "Admission", slug: "admission", emoji: "🏫" },
  { label: "Nursing", slug: "nursing", emoji: "🩺" },
  { label: "Primary Teacher", slug: "primary-teacher", emoji: "👩‍🏫" },
  { label: "BCS", slug: "bcs", emoji: "🏛" },
  { label: "Bank Job", slug: "bank-job", emoji: "🏦" },
  { label: "Niyogon", slug: "niyogon", emoji: "📋" },
  { label: "All Job Preparation", slug: "all-job-prep", emoji: "💼" },
  { label: "Marine Engineering", slug: "marine-engineering", emoji: "⚓" },
  { label: "AI & Software Development", slug: "ai-software-development", emoji: "🤖" },
  { label: "Other / General", slug: "other-general", emoji: "📦" },
];

type Slide = { badge: string; title: string; highlight: string; desc: string; cta: string; ctaLabel: string; type: string };

const slidesEn: Slide[] = [
  { badge: "BCS & GOVERNMENT JOB PREPARATION", title: "Crack the BCS", highlight: "With Smart Practice.", desc: "Prepare for BCS preliminary and written with topic-wise MCQs, model tests, and performance tracking.", cta: "/courses", ctaLabel: "Explore Courses", type: "bcs" },
  { badge: "NURSING ENTRANCE PREPARATION", title: "Your Nursing", highlight: "Career Starts Here.", desc: "Prepare for nursing entrance examinations with comprehensive MCQs, realistic mock tests, and performance tracking.", cta: "/courses", ctaLabel: "Explore Courses", type: "nursing" },
  { badge: "BANK JOB PREPARATION", title: "Your Bank Job", highlight: "Journey Starts Here.", desc: "Prepare for bank job exams with math, English, GK and model tests made for real exam pattern.", cta: "/courses", ctaLabel: "Explore Courses", type: "jobs" },
  { badge: "ADMISSION PREPARATION", title: "Get Your Dream", highlight: "University Seat.", desc: "Prepare for university admission with chapter-wise questions, previous year questions, and mock tests.", cta: "/courses", ctaLabel: "Explore Courses", type: "school" },
];

const slidesBn: Slide[] = [
  { badge: "বিসিএস ও সরকারি চাকরি প্রস্তুতি", title: "বিসিএস ক্র্যাক করুন", highlight: "স্মার্ট প্র্যাকটিস দিয়ে।", desc: "টপিক-ভিত্তিক MCQ, মডেল টেস্ট এবং পারফরম্যান্স ট্র্যাকিং দিয়ে বিসিএস প্রিলি ও লিখিত প্রস্তুতি নিন।", cta: "/courses", ctaLabel: "কোর্স দেখুন", type: "bcs" },
  { badge: "নার্সিং ভর্তি প্রস্তুতি", title: "আপনার নার্সিং", highlight: "ক্যারিয়ার এখান থেকে শুরু।", desc: "ব্যাপক MCQ, বাস্তব মক টেস্ট এবং পারফরম্যান্স ট্র্যাকিং দিয়ে নার্সিং ভর্তি পরীক্ষার প্রস্তুতি নিন।", cta: "/courses", ctaLabel: "কোর্স দেখুন", type: "nursing" },
  { badge: "ব্যাংক চাকরি প্রস্তুতি", title: "আপনার ব্যাংক চাকরি", highlight: "যাত্রা এখান থেকে শুরু।", desc: "গণিত, ইংরেজি, সাধারণ জ্ঞান এবং মডেল টেস্ট দিয়ে ব্যাংক চাকরির পরীক্ষার প্রস্তুতি নিন।", cta: "/courses", ctaLabel: "কোর্স দেখুন", type: "jobs" },
  { badge: "ভর্তি প্রস্তুতি", title: "আপনার স্বপ্নের", highlight: "বিশ্ববিদ্যালয় সিট।", desc: "অধ্যায়-ভিত্তিক প্রশ্ন, বিগত বছরের প্রশ্ন এবং মক টেস্ট দিয়ে বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি নিন।", cta: "/courses", ctaLabel: "কোর্স দেখুন", type: "school" },
];

const FLOAT_CHIPS = [
  { label: "SSC (9-10)", emoji: "📚", cls: "c1" },
  { label: "HSC (11-12)", emoji: "🎓", cls: "c2" },
  { label: "BCS", emoji: "🏛", cls: "c3" },
  { label: "Nursing", emoji: "🩺", cls: "c4" },
  { label: "AI & Software", emoji: "🤖", cls: "c5" },
  { label: "Bank Job", emoji: "🏦", cls: "c6" },
];

export default function Hero() {
  const { lang, t } = useLang();
  const router = useRouter();
  const slides = lang === "bn" ? slidesBn : slidesEn;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showFreeExam, setShowFreeExam] = useState(false);
  const [selectedCat, setSelectedCat] = useState("");
  const slide = slides[current];
  useEffect(() => {
    if (paused) return;
    const tm = setInterval(() => setCurrent((c) => (c + 1) % slides.length), 5000);
    return () => clearInterval(tm);
  }, [paused, slides.length]);
  function handleStartFree() {
    if (!selectedCat) return;
    setShowFreeExam(false);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) router.push(`/register?role=student&next=/free-exam/${selectedCat}`);
    else router.push(`/free-exam/${selectedCat}`);
  }
  return (
    <section className="hero-section" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="hero-inner">
        <div className="hero-content">
          <div className="hero-eyebrow"><span className="eyebrow-dot" />{slide.badge}</div>
          <h1 className="hero-title">{slide.title}<br /><span className="hero-title-shine">{slide.highlight}</span></h1>
          <p className="hero-desc">{slide.desc}</p>
          <div className="hero-info">
            <div className="hero-info-title">{t("heroCardTitle")}</div>
            <div className="hero-info-text">{t("heroCardDesc")}</div>
          </div>
          <div className="hero-trusted">{t("trusted")}</div>
          <div className="hero-buttons">
            <button type="button" onClick={() => setShowFreeExam(true)} className="hero-btn hero-btn-blink">
              {lang === "bn" ? "🎯 তোমার বেস যাচাই করো - ফ্রি পরীক্ষা" : "🎯 Test Your Base - FREE Exam"}
            </button>
            <Link href="/courses" className="hero-btn hero-btn-primary">{t("exploreCourses")}</Link>
            <Link href="/books" className="hero-btn hero-btn-white">{t("browseBooks")}</Link>
            <Link href="/demo-exam" className="hero-btn hero-btn-glass">{t("demoExam")}</Link>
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
          <div className="hero-caption">{lang === "bn" ? "শিখুন। প্র্যাকটিস করুন। সফল হোন।" : "Learn. Practice. Succeed."}</div>
          <div className="hero-caption2">{t("caption")}</div>
        </div>
        <div className="hero-visual">
          <div className="hero-3d-wrap">
            <div className="hero-3d-ring" />
            <img src="/hero-common.png" alt="All exam categories" className="hero-img-3d" />
            {FLOAT_CHIPS.map((c) => (
              <span key={c.label} className={`hero-chip ${c.cls}`}>{c.emoji} {c.label}</span>
            ))}
            <div className="hero-badge-3d">{lang === "bn" ? "সব এক জায়গায়" : "All in One Place"}</div>
          </div>
        </div>
      </div>
      {showFreeExam && (
        <div className="free-modal-backdrop" onClick={() => setShowFreeExam(false)}>
          <div className="free-modal" onClick={(e) => e.stopPropagation()}>
            <div className="free-modal-head">
              <div>
                <p className="free-modal-eyebrow">{lang === "bn" ? "🎯 ফ্রি পরীক্ষা" : "🎯 FREE EXAM"}</p>
                <h3 className="free-modal-title">{lang === "bn" ? "তোমার বেস যাচাই করো" : "Test Your Base First"}</h3>
                <p className="free-modal-sub">{lang === "bn" ? "১টা ক্যাটাগরি বেছে নাও - ঐ ক্যাটাগরির ১টা ফ্রি পরীক্ষা পাবে।" : "Choose 1 category - you will get 1 FREE exam for that category."}</p>
              </div>
              <button type="button" onClick={() => setShowFreeExam(false)} className="free-modal-close">X</button>
            </div>
            <div className="free-cat-grid">
              {FREE_CATEGORIES.map((c) => (
                <button key={c.slug} type="button" onClick={() => setSelectedCat(c.slug)} className={`free-cat-btn ${selectedCat === c.slug ? "selected" : ""}`}>
                  <span>{c.emoji}</span> {c.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={handleStartFree} disabled={!selectedCat} className="free-start-btn">
              {selectedCat ? `${lang === "bn" ? "ফ্রি পরীক্ষা শুরু করো" : "Start FREE Exam"} - ${FREE_CATEGORIES.find(c => c.slug === selectedCat)?.label} →` : (lang === "bn" ? "আগে ক্যাটাগরি বেছে নাও" : "Select a Category First")}
            </button>
            <p className="free-modal-note">{lang === "bn" ? "পেমেন্ট লাগবে না। শুধু সাইনআপ - ২ মিনিট।" : "No payment. Signup only - 2 min."}</p>
          </div>
        </div>
      )}
      <style jsx>{`
        .hero-section{background:linear-gradient(100deg,#0B1220 0%,#10263A 55%,#143349 100%);color:#fff;overflow:hidden}
        .hero-inner{max-width:1200px;margin:0 auto;padding:32px 24px;display:grid;grid-template-columns:1.1fr .9fr;gap:24px;align-items:center;min-height:440px}
        .hero-eyebrow{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(45,212,191,.30);background:rgba(45,212,191,.10);color:#7DD3C0;padding:6px 12px;border-radius:999px;font-size:11px;letter-spacing:1.5px;font-weight:700}
        .eyebrow-dot{width:8px;height:8px;border-radius:50%;background:#2dd4bf;flex-shrink:0}
        .hero-title{font-size:48px;line-height:1.05;font-weight:800;margin:18px 0 12px}
        .hero-title-shine{background:linear-gradient(100deg,#7DD3C0,#fff 45%,#7DD3C0);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 3s linear infinite}
        @keyframes shine{0%{background-position:200% 0}100%{background-position:-200% 0}}
        .hero-desc{color:rgba(255,255,255,.85);max-width:520px;line-height:1.6;margin:0}
        .hero-info{background:rgba(45,212,191,.08);border:1px solid rgba(45,212,191,.25);border-left:3px solid #2dd4bf;border-radius:10px;padding:12px 14px;margin:18px 0 10px;max-width:520px}
        .hero-info-title{font-weight:700;font-size:14px}.hero-info-text{font-size:13px;color:rgba(255,255,255,.75);margin-top:3px}
        .hero-trusted{font-size:13px;color:rgba(255,255,255,.8);margin:10px 0 16px}
        .hero-buttons{display:flex;gap:10px;flex-wrap:wrap}
        .hero-btn{display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0 18px;border-radius:999px;font-size:14px;font-weight:700;text-decoration:none;white-space:nowrap;border:0;cursor:pointer;min-width:140px}
        .hero-btn-primary{background:#2dd4bf;color:#0B1220}
        .hero-btn-white{background:#fff;color:#0B1220}
        .hero-btn-glass{background:rgba(255,255,255,.12);border:1px solid rgba(45,212,191,.45);color:#fff}
        @keyframes blinkFreeExam{0%,100%{box-shadow:0 0 0 0 rgba(45,212,191,.7);transform:scale(1)}50%{box-shadow:0 0 0 10px rgba(45,212,191,0);transform:scale(1.04)}}
        .hero-btn-blink{background:linear-gradient(90deg,#2dd4bf,#7DD3C0)!important;color:#0B1220!important;animation:blinkFreeExam 1.2s infinite!important;font-weight:900!important}
        .hero-bottom{display:flex;align-items:center;gap:14px;margin-top:18px}
        .hero-dots{display:flex;gap:8px;align-items:center}
        .hero-dot{width:9px;height:9px;padding:0;border:0;border-radius:20px;background:rgba(255,255,255,.35);cursor:pointer;transition:width .3s ease}
        .hero-dot.active{width:32px;background:#2dd4bf}
        .hero-count{font-size:13px;font-weight:700}
        .hero-arrows{display:flex;gap:8px;margin-left:8px}
        .hero-arrows button{width:32px;height:32px;border-radius:50%;border:1px solid rgba(45,212,191,.40);background:transparent;color:#fff;cursor:pointer;font-size:18px;line-height:1}
        .hero-caption{margin-top:14px;font-size:13px;font-weight:700}
        .hero-caption2{margin-top:6px;font-size:12px;color:rgba(255,255,255,.65)}
        .hero-visual{display:flex;align-items:center;justify-content:center;min-height:420px;perspective:1000px}
        .hero-3d-wrap{position:relative;width:100%;max-width:440px;transform-style:preserve-3d;animation:hero3dFloat 6s ease-in-out infinite}
        @keyframes hero3dFloat{0%,100%{transform:rotateY(-6deg) rotateX(2deg) translateY(0)}50%{transform:rotateY(6deg) rotateX(-2deg) translateY(-12px)}}
        .hero-3d-ring{position:absolute;inset:-18px;border-radius:50%;border:1px dashed rgba(45,212,191,.35);animation:heroSpin 18s linear infinite}
        @keyframes heroSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        .hero-img-3d{width:100%;height:auto;max-height:420px;object-fit:contain;display:block;border-radius:24px;filter:drop-shadow(0 25px 50px rgba(45,212,191,.25));transform:translateZ(30px)}
        .hero-chip{position:absolute;background:rgba(11,18,32,.9);border:1px solid rgba(45,212,191,.45);color:#fff;border-radius:999px;padding:6px 10px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 10px 25px rgba(0,0,0,.4);animation:chipFloat 4s ease-in-out infinite}
        @keyframes chipFloat{0%,100%{transform:translateY(0) translateZ(50px)}50%{transform:translateY(-10px) translateZ(60px)}}
        .hero-chip.c1{top:6%;left:-4%;animation-delay:0s}.hero-chip.c2{top:12%;right:-2%;animation-delay:.5s}.hero-chip.c3{top:48%;left:-8%;animation-delay:1s}.hero-chip.c4{top:52%;right:-6%;animation-delay:1.5s}.hero-chip.c5{bottom:14%;left:-2%;animation-delay:2s}.hero-chip.c6{bottom:8%;right:4%;animation-delay:2.5s}
        .hero-badge-3d{position:absolute;bottom:-10px;left:50%;transform:translateX(-50%) translateZ(60px);background:#2dd4bf;color:#0B1220;border-radius:999px;padding:8px 14px;font-size:12px;font-weight:900;white-space:nowrap;box-shadow:0 15px 30px rgba(45,212,191,.4)}
        .free-modal-backdrop{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.7);padding:16px}
        .free-modal{width:100%;max-width:520px;background:#10263A;border:1px solid rgba(45,212,191,.3);border-radius:20px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.5)}
        .free-modal-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
        .free-modal-eyebrow{font-size:11px;font-weight:800;letter-spacing:1.5px;color:#7DD3C0}
        .free-modal-title{font-size:20px;font-weight:900;color:#fff;margin:4px 0}
        .free-modal-sub{font-size:13px;color:rgba(255,255,255,.7);margin:0}
        .free-modal-close{width:32px;height:32px;border-radius:999px;border:0;background:rgba(255,255,255,.1);color:#fff;cursor:pointer;flex-shrink:0}
        .free-cat-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
        .free-cat-btn{display:flex;align-items:center;gap:8px;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.05);color:#fff;font-size:13px;font-weight:600;cursor:pointer;text-align:left}
        .free-cat-btn.selected{border-color:#2dd4bf;background:#2dd4bf;color:#0B1220}
        .free-start-btn{width:100%;margin-top:16px;padding:12px;border:0;border-radius:999px;background:#2dd4bf;color:#0B1220;font-size:14px;font-weight:900;cursor:pointer}
        .free-start-btn:disabled{opacity:.4;cursor:not-allowed}
        .free-modal-note{text-align:center;font-size:12px;color:rgba(255,255,255,.5);margin:8px 0 0}
        @media(max-width:768px){
          .hero-inner{grid-template-columns:1fr;padding:20px 16px 12px;min-height:0;gap:0}
          .hero-title{font-size:34px;margin:14px 0 10px}
          .hero-visual{min-height:0;margin-top:10px}
          .hero-3d-wrap{max-width:320px}
          .hero-img-3d{max-height:300px}
          .hero-chip{font-size:10px;padding:4px 8px}
          .hero-chip.c1{left:0}.hero-chip.c3{left:0}.hero-chip.c5{left:0}
          .hero-buttons{flex-wrap:wrap;gap:6px}
          .hero-btn{flex:1 1 40%;height:40px;padding:0 8px;font-size:12px}
          .hero-btn-blink{flex:1 1 100%}
        }
      `}</style>
    </section>
  );
}