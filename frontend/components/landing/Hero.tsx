
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const slides = [
  {
    badge: "🎓 BCS & Government Job Preparation",
    title: "Crack the BCS",
    highlight: "With Confidence",
    desc: "Bangladesh's most focused BCS prep platform. Timed exams, instant results, and deep analytics.",
    cta: "/login",
    ctaLabel: "Start Preparing",
    bg: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0d5c5c 100%)",
    accent: "#2dd4bf",
    img: "🏛️",
  },
  {
    badge: "📚 School & College",
    title: "SSC & HSC",
    highlight: "Master Every Topic",
    desc: "Class 9-10 and HSC 11-12 full syllabus coverage with subject-wise practice exams and solutions.",
    cta: "/tutorials/class-9-10",
    ctaLabel: "Explore Syllabus",
    bg: "linear-gradient(135deg, #1e1b4b 0%, #3730a3 50%, #6d28d9 100%)",
    accent: "#a78bfa",
    img: "📖",
  },
  {
    badge: "🏥 Nursing Preparation",
    title: "Nursing Entrance",
    highlight: "Exam Ready",
    desc: "Comprehensive nursing exam prep with MCQs, mock tests, and performance tracking.",
    cta: "/tutorials/nursing",
    ctaLabel: "Start Now",
    bg: "linear-gradient(135deg, #0c4a6e 0%, #0369a1 50%, #0891b2 100%)",
    accent: "#7dd3fc",
    img: "🏥",
  },
  {
    badge: "🏦 Bank & Job Preparation",
    title: "Get Your Dream",
    highlight: "Government Job",
    desc: "Bank job, Niyogon, and all government job preparation with expert-curated question banks.",
    cta: "/tutorials/bank-job",
    ctaLabel: "Explore Courses",
    bg: "linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)",
    accent: "#6ee7b7",
    img: "💼",
  },
];

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((previous) => (previous + 1) % slides.length);
    }, 4500);

    return () => clearInterval(timer);
  }, []);

  function goTo(idx: number) {
    if (animating || idx === current) return;

    setAnimating(true);

    setTimeout(() => {
      setCurrent(idx);
      setAnimating(false);
    }, 300);
  }

  const slide = slides[current];

  return (
    <section
      id="home"
      className="hero-section"
      style={{
        background: slide.bg,
        transition: "background 0.6s ease",
      }}
    >
      <div className="hero-circle hero-circle-top" />
      <div className="hero-circle hero-circle-bottom" />

      <div className="hero-container">
        <div
          className="hero-content"
          style={{
            opacity: animating ? 0 : 1,
            transform: animating ? "translateY(16px)" : "translateY(0)",
            transition: "opacity 0.3s ease, transform 0.3s ease",
          }}
        >
          <span className="hero-badge">{slide.badge}</span>

          <h1 className="hero-title">
            {slide.title}
            <br />
            <span style={{ color: slide.accent }}>
              {slide.highlight}
            </span>
          </h1>

          <p className="hero-description">{slide.desc}</p>

          <div className="hero-buttons">
            <Link href={slide.cta} className="hero-primary-button">
              {slide.ctaLabel} →
            </Link>

            <Link href="/#demo" className="hero-secondary-button">
              Request Demo
            </Link>
          </div>

          <div className="hero-dots">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === current ? "true" : undefined}
                style={{
                  width: i === current ? "28px" : "8px",
                  background:
                    i === current
                      ? slide.accent
                      : "rgba(255,255,255,0.3)",
                }}
              />
            ))}
          </div>
        </div>

        <div
          className="hero-emoji"
          style={{
            opacity: animating ? 0 : 0.9,
            transform: animating ? "scale(0.8)" : "scale(1)",
            transition: "opacity 0.3s ease, transform 0.3s ease",
          }}
        >
          {slide.img}
        </div>
      </div>

      <style jsx>{`
        .hero-section {
          min-height: 520px;
          display: flex;
          align-items: center;
          position: relative;
          overflow: hidden;
          width: 100%;
        }

        .hero-circle {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.04);
          pointer-events: none;
        }

        .hero-circle-top {
          width: 360px;
          height: 360px;
          top: -80px;
          right: -80px;
        }

        .hero-circle-bottom {
          width: 280px;
          height: 280px;
          bottom: -60px;
          left: -60px;
        }

        .hero-container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 60px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 40px;
        }

        .hero-content {
          flex: 1;
          min-width: 0;
        }

        .hero-badge {
          display: inline-block;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 999px;
          padding: 6px 16px;
          font-size: 13px;
          font-weight: 600;
          color: #fff;
          margin-bottom: 24px;
        }

        .hero-title {
          font-size: clamp(32px, 5vw, 58px);
          font-weight: 900;
          color: #fff;
          line-height: 1.1;
          margin: 0;
          font-family: serif;
        }

        .hero-description {
          font-size: 17px;
          color: rgba(255, 255, 255, 0.75);
          margin-top: 20px;
          max-width: 520px;
          line-height: 1.7;
        }

        .hero-buttons {
          display: flex;
          gap: 14px;
          margin-top: 36px;
          flex-wrap: wrap;
        }

        .hero-primary-button,
        .hero-secondary-button {
          padding: 14px 32px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 15px;
          text-decoration: none;
          display: inline-block;
        }

        .hero-primary-button {
          background: var(--hero-accent, #2dd4bf);
          color: #0f172a;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }

        .hero-secondary-button {
          background: rgba(255, 255, 255, 0.12);
          border: 1.5px solid rgba(255, 255, 255, 0.3);
          color: #fff;
          font-weight: 600;
        }

        .hero-dots {
          display: flex;
          gap: 8px;
          margin-top: 36px;
        }

        .hero-dots button {
          height: 8px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          padding: 0;
          transition: all 0.3s ease;
        }

        .hero-emoji {
          font-size: clamp(80px, 12vw, 160px);
          flex-shrink: 0;
          user-select: none;
          filter: drop-shadow(0 8px 24px rgba(0, 0, 0, 0.3));
        }

        @media (max-width: 640px) {
          .hero-section {
            min-height: 0;
          }

          .hero-container {
            padding: 38px 20px 30px;
            gap: 10px;
            align-items: flex-start;
          }

          .hero-content {
            width: 100%;
          }

          .hero-badge {
            font-size: 11px;
            padding: 6px 11px;
            margin-bottom: 18px;
            max-width: 100%;
          }

          .hero-title {
            font-size: clamp(29px, 8vw, 40px);
            line-height: 1.12;
          }

          .hero-description {
            font-size: 14px;
            line-height: 1.6;
            margin-top: 13px;
            max-width: 100%;
          }

          .hero-buttons {
            gap: 10px;
            margin-top: 22px;
          }

          .hero-primary-button,
          .hero-secondary-button {
            padding: 12px 15px;
            font-size: 13px;
          }

          .hero-dots {
            margin-top: 24px;
          }

          .hero-emoji {
            font-size: clamp(48px, 13vw, 76px);
            margin-top: 45px;
          }

          .hero-circle-top {
            width: 200px;
            height: 200px;
            top: -70px;
            right: -90px;
          }

          .hero-circle-bottom {
            width: 170px;
            height: 170px;
            bottom: -80px;
            left: -80px;
          }
        }

        @media (max-width: 380px) {
          .hero-container {
            padding-left: 15px;
            padding-right: 15px;
          }

          .hero-emoji {
            display: none;
          }

          .hero-buttons {
            flex-direction: column;
          }

          .hero-primary-button,
          .hero-secondary-button {
            text-align: center;
          }
        }
      `}</style>
    </section>
  );
}
