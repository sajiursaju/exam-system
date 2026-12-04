
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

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
};

const slides: Slide[] = [
  {
    badge: "BCS & GOVERNMENT JOB PREPARATION",
    title: "Crack the BCS",
    highlight: "With Confidence.",
    desc: "Bangladesh's focused BCS preparation platform. Practice with timed exams, instant results, and detailed performance analytics.",
    cta: "/login",
    ctaLabel: "Start Preparing",
    bg: "linear-gradient(125deg, #071b35 0%, #123c59 55%, #075b58 100%)",
    accent: "#40e0c0",
    type: "bcs",
  },
  {
    badge: "SCHOOL & COLLEGE EDUCATION",
    title: "SSC & HSC",
    highlight: "Master Every Topic.",
    desc: "Complete Class 9–10 and HSC 11–12 preparation with subject-wise practice exams, quality questions, and detailed solutions.",
    cta: "/tutorials/class-9-10",
    ctaLabel: "Explore Syllabus",
    bg: "linear-gradient(125deg, #171344 0%, #37318c 55%, #6541a9 100%)",
    accent: "#c4a5ff",
    type: "school",
  },
  {
    badge: "NURSING ENTRANCE PREPARATION",
    title: "Your Nursing",
    highlight: "Career Starts Here.",
    desc: "Prepare for nursing entrance examinations with comprehensive MCQs, realistic mock tests, and performance tracking.",
    cta: "/tutorials/nursing",
    ctaLabel: "Start Learning",
    bg: "linear-gradient(125deg, #082e4a 0%, #075b85 55%, #087d9a 100%)",
    accent: "#7ddcff",
    type: "nursing",
  },
  {
    badge: "BANK & GOVERNMENT JOB PREPARATION",
    title: "Get Your Dream",
    highlight: "Government Job.",
    desc: "Prepare for bank jobs, Niyogon, and government recruitment examinations with expertly curated question banks.",
    cta: "/tutorials/bank-job",
    ctaLabel: "Explore Courses",
    bg: "linear-gradient(125deg, #052f28 0%, #075b43 55%, #08785c 100%)",
    accent: "#73edb5",
    type: "jobs",
  },
];

/* ---------------------------------
   Custom SVG Education Illustrations
---------------------------------- */

function HeroIllustration({ type }: { type: Slide["type"] }) {
  return (
    <div className="hero-art">
      <div className="art-glow" />

      <svg
        viewBox="0 0 520 440"
        xmlns="http://www.w3.org/2000/svg"
        className="hero-svg"
        role="img"
        aria-label={`${type} education illustration`}
      >
        <defs>
          <linearGradient id="artCard" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity=".23" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity=".07" />
          </linearGradient>

          <linearGradient id="artAccent" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity=".95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity=".55" />
          </linearGradient>
        </defs>

        {/* Background decorations */}
        <circle cx="260" cy="210" r="175" fill="#ffffff" opacity=".035" />
        <circle cx="260" cy="210" r="135" fill="none" stroke="#ffffff" strokeOpacity=".13" strokeWidth="1.5" strokeDasharray="5 9" />

        <path
          d="M90 350 L145 310 L200 350"
          stroke="#ffffff"
          opacity=".12"
          strokeWidth="2"
          fill="none"
        />

        {/* Main illustration card */}
        <rect
          x="105"
          y="63"
          width="310"
          height="310"
          rx="30"
          fill="url(#artCard)"
          stroke="#ffffff"
          strokeOpacity=".22"
          strokeWidth="1.5"
        />

        <rect
          x="126"
          y="84"
          width="268"
          height="268"
          rx="22"
          fill="#071b35"
          fillOpacity=".23"
        />

        {/* Small top heading */}
        <rect x="150" y="107" width="100" height="8" rx="4" fill="#ffffff" opacity=".8" />
        <rect x="150" y="123" width="65" height="5" rx="2.5" fill="#ffffff" opacity=".28" />

        {/* Category illustrations */}
        {type === "bcs" && (
          <g>
            {/* Government building */}
            <path d="M185 207 L260 156 L335 207 Z" fill="url(#artAccent)" />
            <rect x="190" y="207" width="140" height="11" rx="2" fill="#ffffff" />
            {[207, 237, 267, 297].map((x) => (
              <g key={x}>
                <rect x={x} y="218" width="13" height="67" rx="3" fill="#ffffff" opacity=".88" />
                <rect x={x - 3} y="214" width="19" height="5" rx="2" fill="#ffffff" />
              </g>
            ))}
            <rect x="181" y="285" width="158" height="10" rx="3" fill="#ffffff" />
            <rect x="173" y="296" width="174" height="9" rx="3" fill="#ffffff" opacity=".7" />
            <circle cx="260" cy="181" r="9" fill="#0d5c58" />
            <path d="M256 181 L259 184 L265 177" stroke="#ffffff" strokeWidth="2" fill="none" />
          </g>
        )}

        {type === "school" && (
          <g>
            {/* Open book */}
            <path
              d="M260 208 C230 184 184 185 163 198 L163 283 C193 269 233 273 260 298 Z"
              fill="#ffffff"
              opacity=".92"
            />
            <path
              d="M260 208 C290 184 336 185 357 198 L357 283 C327 269 287 273 260 298 Z"
              fill="#ffffff"
              opacity=".72"
            />
            <path d="M260 208 L260 298" stroke="#51429c" strokeWidth="4" />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <path d={`M181 ${220 + i * 19} Q215 ${210 + i * 19} 241 ${225 + i * 19}`} stroke="#6653aa" strokeWidth="3" fill="none" opacity=".65" />
                <path d={`M279 ${225 + i * 19} Q310 ${210 + i * 19} 339 ${220 + i * 19}`} stroke="#6653aa" strokeWidth="3" fill="none" opacity=".65" />
              </g>
            ))}
            <path d="M260 161 L267 178 L285 179 L271 190 L276 207 L260 197 L244 207 L249 190 L235 179 L253 178 Z" fill="#ffffff" />
          </g>
        )}

        {type === "nursing" && (
          <g>
            {/* Medical shield and cross */}
            <path
              d="M260 158 L340 186 L330 259 Q312 298 260 322 Q208 298 190 259 L180 186 Z"
              fill="#ffffff"
              opacity=".9"
            />
            <path d="M260 181 L320 202 L313 252 Q300 278 260 300 Q220 278 207 252 L200 202 Z" fill="#08799b" />
            <rect x="247" y="209" width="26" height="75" rx="5" fill="#ffffff" />
            <rect x="222" y="234" width="76" height="25" rx="5" fill="#ffffff" />
            <circle cx="350" cy="154" r="17" fill="#ffffff" opacity=".8" />
            <path d="M350 145 V163 M341 154 H359" stroke="#08799b" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {type === "jobs" && (
          <g>
            {/* Briefcase */}
            <rect x="177" y="205" width="166" height="103" rx="15" fill="#ffffff" opacity=".9" />
            <rect x="224" y="180" width="72" height="35" rx="9" stroke="#ffffff" strokeWidth="10" fill="none" />
            <rect x="177" y="232" width="166" height="18" fill="#08785c" />
            <rect x="245" y="230" width="30" height="22" rx="4" fill="#ffffff" />
            <path d="M190 271 H330" stroke="#08785c" strokeWidth="4" opacity=".3" />
            <circle cx="260" cy="281" r="5" fill="#08785c" />
          </g>
        )}

        {/* Bottom progress bars */}
        <rect x="150" y="324" width="145" height="7" rx="4" fill="#ffffff" opacity=".2" />
        <rect x="150" y="324" width="105" height="7" rx="4" fill="#ffffff" opacity=".85" />
        <circle cx="365" cy="328" r="5" fill="#ffffff" />

        {/* Floating achievement card */}
        <g>
          <rect x="35" y="137" width="105" height="83" rx="16" fill="#ffffff" fillOpacity=".94" />
          <circle cx="65" cy="169" r="17" fill="#0d9488" />
          <path d="M57 169 L63 175 L74 162" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" />
          <rect x="89" y="158" width="35" height="5" rx="3" fill="#123c59" />
          <rect x="89" y="169" width="28" height="4" rx="2" fill="#123c59" opacity=".3" />
          <rect x="51" y="197" width="73" height="5" rx="3" fill="#123c59" opacity=".2" />
        </g>

        {/* Floating success badge */}
        <g>
          <rect x="363" y="264" width="126" height="76" rx="17" fill="#ffffff" fillOpacity=".95" />
          <circle cx="390" cy="291" r="13" fill="#16a078" />
          <path d="M384 291 L389 296 L397 285" stroke="#ffffff" strokeWidth="2.5" fill="none" />
          <rect x="411" y="282" width="62" height="5" rx="3" fill="#123c59" />
          <rect x="411" y="293" width="44" height="4" rx="2" fill="#123c59" opacity=".3" />
          <rect x="381" y="316" width="89" height="5" rx="3" fill="#123c59" opacity=".2" />
        </g>

        {/* Decorative stars */}
        <path d="M412 94 L417 107 L430 112 L417 117 L412 130 L407 117 L394 112 L407 107 Z" fill="#ffffff" opacity=".8" />
        <circle cx="88" cy="287" r="5" fill="#ffffff" opacity=".7" />
        <circle cx="436" cy="201" r="7" fill="#ffffff" opacity=".5" />
      </svg>

      <div className="art-caption">
        <span className="art-caption-icon">✓</span>
        <div>
          <strong>Learn. Practice. Succeed.</strong>
          <small>Your journey to success starts here.</small>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------
   Main Hero Component
---------------------------------- */

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const slide = slides[current];

  useEffect(() => {
    if (paused) return;

    const timer = window.setTimeout(() => {
      setCurrent((previous) => (previous + 1) % slides.length);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [current, paused]);

  function goTo(index: number) {
    setCurrent(index);
  }

  function nextSlide() {
    setCurrent((previous) => (previous + 1) % slides.length);
  }

  function previousSlide() {
    setCurrent((previous) => (previous - 1 + slides.length) % slides.length);
  }

  return (
    <section
      id="home"
      className="hero-section"
      style={{
        background: slide.bg,
        "--hero-accent": slide.accent,
      } as React.CSSProperties}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      aria-roledescription="carousel"
      aria-label="Mr Exam Mentor Mainul education programs"
    >
      <div className="hero-orb hero-orb-one" />
      <div className="hero-orb hero-orb-two" />
      <div className="hero-grid-pattern" />

      <div className="hero-container">
        {/* Left content */}
        <div className="hero-content" key={current}>
          <div className="hero-eyebrow">
            <span className="eyebrow-dot" />
            {slide.badge}
          </div>

          <h1 className="hero-title">
            {slide.title}
            <span className="hero-highlight">
              {slide.highlight}
            </span>
          </h1>

          <p className="hero-description">{slide.desc}</p>

          <div className="hero-buttons">
            <Link href={slide.cta} className="hero-primary-button">
              {slide.ctaLabel}
              <span aria-hidden="true">→</span>
            </Link>

            <Link href="/#demo" className="hero-secondary-button">
              <span className="demo-play">▶</span>
              Request Demo
            </Link>
          </div>

          <div className="hero-bottom">
            <div className="hero-dots" aria-label="Choose slide">
              {slides.map((item, index) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => goTo(index)}
                  className={`hero-dot ${current === index ? "active" : ""}`}
                  style={{
                    backgroundColor:
                      current === index ? slide.accent : undefined,
                  }}
                  aria-label={`Go to ${item.badge}`}
                  aria-current={current === index ? "true" : undefined}
                />
              ))}
            </div>

            <span className="slide-counter">
              0{current + 1}
              <span>/</span>
              0{slides.length}
            </span>

            <div className="hero-arrows">
              <button
                type="button"
                onClick={previousSlide}
                aria-label="Previous slide"
              >
                ←
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
              >
                →
              </button>
            </div>
          </div>
        </div>

        {/* Right illustration */}
        <div className="hero-visual" key={`visual-${current}`}>
          <HeroIllustration type={slide.type} />
        </div>
      </div>

      <div className="hero-bottom-decoration">
        <span />
        Empowering students to conquer every exam
      </div>

      <style jsx>{`
        .hero-section {
          min-height: 590px;
          width: 100%;
          position: relative;
          display: flex;
          align-items: center;
          overflow: hidden;
          isolation: isolate;
          transition: background 0.7s ease;
        }

        .hero-orb {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, .045);
          pointer-events: none;
          z-index: -1;
        }

        .hero-orb-one {
          width: 480px;
          height: 480px;
          top: -230px;
          right: 3%;
        }

        .hero-orb-two {
          width: 360px;
          height: 360px;
          bottom: -220px;
          left: 10%;
        }

        .hero-grid-pattern {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          opacity: .11;
          background-image: radial-gradient(
            rgba(255,255,255,.5) 1px,
            transparent 1px
          );
          background-size: 28px 28px;
          mask-image: linear-gradient(
            to right,
            transparent,
            black 45%,
            transparent
          );
        }

        .hero-container {
          width: 100%;
          max-width: 1240px;
          margin: 0 auto;
          padding: 70px 32px 85px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 35px;
          position: relative;
          z-index: 1;
        }

        .hero-content {
          min-width: 0;
          animation: contentEnter .55s ease both;
        }

        .hero-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 10px 16px;
          background: rgba(255,255,255,.10);
          border: 1px solid rgba(255,255,255,.18);
          border-radius: 100px;
          color: #fff;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.15px;
          margin-bottom: 27px;
          backdrop-filter: blur(10px);
        }

        .eyebrow-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--hero-accent);
          box-shadow: 0 0 12px var(--hero-accent);
          flex-shrink: 0;
        }

        .hero-title {
          font-family: inherit;
          font-size: clamp(40px, 5vw, 66px);
          font-weight: 900;
          line-height: 1.08;
          letter-spacing: -2px;
          color: #fff;
          margin: 0;
        }

        .hero-highlight {
          display: block;
          color: var(--hero-accent);
          margin-top: 7px;
        }

        .hero-description {
          font-size: 16px;
          line-height: 1.85;
          color: rgba(255,255,255,.77);
          max-width: 500px;
          margin: 23px 0 0;
        }

        .hero-buttons {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-top: 34px;
          flex-wrap: wrap;
        }

        .hero-primary-button,
        .hero-secondary-button {
          min-height: 52px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 0 25px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 800;
          text-decoration: none;
          transition: transform .25s ease, box-shadow .25s ease,
            background .25s ease;
        }

        .hero-primary-button {
          background: var(--hero-accent);
          color: #071b35;
          box-shadow: 0 8px 28px rgba(0,0,0,.18);
        }

        .hero-primary-button span {
          font-size: 20px;
          transition: transform .25s ease;
        }

        .hero-primary-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(0,0,0,.25);
        }

        .hero-primary-button:hover span {
          transform: translateX(4px);
        }

        .hero-secondary-button {
          color: #fff;
          border: 1px solid rgba(255,255,255,.35);
          background: rgba(255,255,255,.07);
        }

        .hero-secondary-button:hover {
          background: rgba(255,255,255,.16);
          transform: translateY(-3px);
        }

        .demo-play {
          font-size: 11px;
          width: 25px;
          height: 25px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: rgba(255,255,255,.2);
        }

        .hero-bottom {
          display: flex;
          align-items: center;
          gap: 17px;
          margin-top: 45px;
        }

        .hero-dots {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .hero-dot {
          width: 9px;
          height: 9px;
          padding: 0;
          border: 0;
          border-radius: 20px;
          background: rgba(255,255,255,.35);
          cursor: pointer;
          transition: width .3s ease, background .3s ease;
        }

        .hero-dot.active {
          width: 32px;
        }

        .slide-counter {
          font-size: 12px;
          color: #fff;
          font-weight: 800;
          letter-spacing: 1px;
          white-space: nowrap;
        }

        .slide-counter span {
          margin: 0 5px;
          opacity: .5;
        }

        .hero-arrows {
          display: flex;
          gap: 7px;
          margin-left: auto;
        }

        .hero-arrows button {
          width: 35px;
          height: 35px;
          border: 1px solid rgba(255,255,255,.28);
          background: rgba(255,255,255,.07);
          color: white;
          border-radius: 50%;
          font-size: 18px;
          cursor: pointer;
          transition: background .2s ease;
        }

        .hero-arrows button:hover {
          background: rgba(255,255,255,.2);
        }

        /* Illustration */

        .hero-visual {
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: visualEnter .65s ease both;
        }

        .hero-art {
          position: relative;
          width: 100%;
          max-width: 510px;
        }

        .art-glow {
          position: absolute;
          width: 70%;
          height: 65%;
          top: 20%;
          left: 15%;
          border-radius: 50%;
          background: var(--hero-accent);
          opacity: .11;
          filter: blur(75px);
        }

        .hero-svg {
          position: relative;
          width: 100%;
          height: auto;
          display: block;
          overflow: visible;
          filter: drop-shadow(0 25px 40px rgba(0,0,0,.16));
          animation: floatArt 5s ease-in-out infinite;
        }

        .art-caption {
          position: absolute;
          bottom: 2%;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 20px;
          width: max-content;
          max-width: 95%;
          background: rgba(255,255,255,.96);
          border-radius: 14px;
          box-shadow: 0 15px 40px rgba(0,0,0,.2);
          color: #102b3b;
        }

        .art-caption-icon {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #d7f8eb;
          color: #07835b;
          font-size: 20px;
          font-weight: 900;
        }

        .art-caption strong {
          display: block;
          font-size: 12px;
          font-weight: 900;
        }

        .art-caption small {
          display: block;
          margin-top: 3px;
          color: #607181;
          font-size: 10px;
        }

        .hero-bottom-decoration {
          position: absolute;
          bottom: 18px;
          left: 50%;
          transform: translateX(-50%);
          color: rgba(255,255,255,.55);
          font-size: 10px;
          letter-spacing: 1px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 9px;
          white-space: nowrap;
        }

        .hero-bottom-decoration span {
          width: 20px;
          height: 1px;
          background: var(--hero-accent);
        }

        @keyframes contentEnter {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes visualEnter {
          from {
            opacity: 0;
            transform: translateX(20px) scale(.97);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }

        @keyframes floatArt {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @media (max-width: 900px) {
          .hero-section {
            min-height: 540px;
          }

          .hero-container {
            padding: 55px 26px 75px;
            gap: 12px;
          }

          .hero-title {
            font-size: clamp(38px, 5.5vw, 53px);
          }

          .hero-description {
            font-size: 14px;
          }

          .hero-art {
            max-width: 430px;
          }

          .hero-eyebrow {
            font-size: 9px;
            letter-spacing: .8px;
          }

          .hero-primary-button,
          .hero-secondary-button {
            padding: 0 17px;
            font-size: 12px;
          }
        }

        @media (max-width: 640px) {
          .hero-section {
            min-height: auto;
          }

          .hero-container {
            display: flex;
            flex-direction: column;
            align-items: stretch;
            padding: 40px 21px 75px;
            gap: 12px;
          }

          .hero-content {
            width: 100%;
          }

          .hero-eyebrow {
            font-size: 9px;
            padding: 8px 12px;
            margin-bottom: 21px;
            letter-spacing: .7px;
          }

          .hero-title {
            font-size: clamp(36px, 9vw, 49px);
            letter-spacing: -1.5px;
            line-height: 1.12;
          }

          .hero-description {
            font-size: 14px;
            line-height: 1.75;
            margin-top: 15px;
            max-width: 100%;
          }

          .hero-buttons {
            margin-top: 24px;
            gap: 10px;
          }

          .hero-primary-button,
          .hero-secondary-button {
            min-height: 47px;
            padding: 0 17px;
            font-size: 12px;
          }

          .hero-bottom {
            margin-top: 27px;
          }

          .hero-visual {
            margin: 0 auto;
            width: 100%;
            max-width: 440px;
          }

          .hero-art {
            max-width: 100%;
          }

          .art-caption {
            bottom: 1%;
            padding: 10px 15px;
          }

          .art-caption-icon {
            width: 29px;
            height: 29px;
          }

          .art-caption strong {
            font-size: 11px;
          }

          .art-caption small {
            font-size: 9px;
          }

          .hero-bottom-decoration {
            bottom: 17px;
            font-size: 8px;
            letter-spacing: .5px;
          }
        }

        @media (max-width: 380px) {
          .hero-container {
            padding-left: 16px;
            padding-right: 16px;
          }

          .hero-title {
            font-size: 35px;
          }

          .hero-buttons {
            flex-direction: column;
            align-items: stretch;
          }

          .hero-primary-button,
          .hero-secondary-button {
            width: 100%;
          }

          .hero-bottom-decoration {
            font-size: 7px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-section,
          .hero-content,
          .hero-visual,
          .hero-svg,
          .hero-primary-button,
          .hero-secondary-button,
          .hero-dot {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}
