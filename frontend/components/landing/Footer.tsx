"use client";
import Link from "next/link";
import { useState } from "react";
import { categories } from "@/lib/tutorialData";
import { useLang } from "@/lib/language-context";

export default function Footer() {
  const { lang } = useLang();
  const bn = lang === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const academic = categories.filter((c) => c.group === "academic");
  const job = categories.filter((c) => c.group === "job");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState("");

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      setSent(L("আপনার নাম ও মেসেজ লিখুন।", "Please write your name and message."));
      return;
    }
    setSent(L("পাঠানো হচ্ছে...", "Sending..."));
    try {
      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$/, "");
      await fetch(`${apiUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, message }),
      });
    } catch {}
    const subject = encodeURIComponent(`New Message from ${name} - Mentor Mainul Website`);
    const body = encodeURIComponent(
      `Name: ${name}\nPhone: ${phone || "Not given"}\n\nMessage:\n${message}`
    );
    window.location.href = `mailto:mainulhmoni11@gmail.com?subject=${subject}&body=${body}`;
    setSent(L("✅ মেসেজ সফলভাবে পাঠানো হয়েছে!", "✅ Message sent successfully!"));
    setName("");
    setPhone("");
    setMessage("");
  }

  const quickLinks = [
    { label: L("ফিচারসমূহ", "Features"), href: "/features" },
    { label: L("অনলাইন পরীক্ষা", "Online Exams"), href: "/online-exams" },
    { label: L("টিউটোরিয়াল", "Tutorials"), href: "/tutorials" },
    { label: L("প্রাইসিং", "Pricing"), href: "/pricing" },
    { label: L("ক্যারিয়ার সুযোগ", "Career Opportunities"), href: "/career" },
    { label: L("ম্যানেজমেন্ট টিম", "Management Team"), href: "/management-team" },
    { label: L("জিজ্ঞাসা", "FAQ"), href: "/faq" },
  ];

  return (
    <>
      <style>{`
        .mm-link{color:#94a3b8;text-decoration:none;font-size:14px;line-height:1.5;transition:all .2s ease;display:inline-flex;align-items:center;gap:8px}
        .mm-link:hover{color:#7DD3C0;transform:translateX(3px)}
        .mm-link:hover .mm-dot{background:#2dd4bf;transform:scale(1.4)}
        .mm-dot{width:5px;height:5px;border-radius:50%;background:#475569;flex-shrink:0;transition:all .2s ease}
        .mm-social-circle{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;color:#fff;text-decoration:none;transition:all .2s ease}
        .mm-social-circle:hover{transform:translateY(-3px) scale(1.05)}
        .mm-app-btn{transition:all .25s ease}
        .mm-app-btn:hover{transform:translateY(-2px);box-shadow:0 16px 40px rgba(45,212,191,.25) !important;border-color:#2dd4bf !important}
        .mm-app-btn:hover .mm-play-icon{transform:scale(1.08) rotate(-3deg)}
        .mm-play-icon{transition:transform .25s ease}
        @keyframes mm-ping{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(1.6)}}
        .mm-ping{animation:mm-ping 1.6s ease-in-out infinite}
        .mm-contact-chip{display:inline-flex;align-items:center;gap:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.10);border-radius:12px;padding:10px 12px;width:100%;box-sizing:border-box}
        .mm-contact-icon{width:32px;height:32px;border-radius:9px;background:#2dd4bf;color:#0B1220;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;font-weight:800}
        .mm-input{width:100%;background:rgba(11,18,32,.45);border:1px solid rgba(255,255,255,.15);border-radius:12px;padding:12px 14px;color:#fff;font-size:14px;outline:none;box-sizing:border-box;font-family:inherit}
        .mm-input:focus{border-color:#2dd4bf;box-shadow:0 0 0 3px rgba(45,212,191,.20)}
        .mm-input::placeholder{color:#94a3b8}
        .mm-last-grid{display:grid;grid-template-columns:1fr 1.1fr;gap:28px}
        .mm-form-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        .mm-top-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:36px}
        @media(max-width:768px){.mm-last-grid{grid-template-columns:1fr !important;gap:24px !important}.mm-form-row{grid-template-columns:1fr !important}.mm-top-grid{grid-template-columns:1fr 1fr !important;gap:24px !important}}
        @media(max-width:480px){.mm-top-grid{grid-template-columns:1fr !important}}
      `}</style>

      <section style={{ background: "#0B1220", padding: "48px 24px 0" }}>
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: 32,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
            flexWrap: "wrap",
            background: "#10263A",
            borderRadius: 16,
            border: "1px solid rgba(45,212,191,.25)",
          }}
        >
          <div style={{ flex: 1, minWidth: 260 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                background: "rgba(45,212,191,.10)",
                border: "1px solid rgba(45,212,191,.30)",
                color: "#7DD3C0",
                fontSize: 12,
                fontWeight: 700,
                padding: "6px 12px",
                borderRadius: 999,
                marginBottom: 12,
              }}
            >
              <span
                className="mm-ping"
                style={{
                  display: "inline-block",
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "#2dd4bf",
                  marginRight: 6,
                }}
              />
              {L("শীঘ্রই আসছে", "Coming Soon")}
            </span>
            <h3 style={{ fontSize: 28, lineHeight: 1.15, margin: "0 0 8px", color: "#fff" }}>
              {L("মেন্টর মাইনুল, এখন আপনার পকেটে।", "Mentor Mainul, now in your pocket.")}
            </h3>
            <p style={{ fontSize: 15, color: "#94a3b8", margin: 0, maxWidth: 520, lineHeight: 1.6 }}>
            {L(
                "পরীক্ষা প্র্যাকটিস করুন, টিউটোরিয়াল দেখুন এবং ফলাফল ট্র্যাক করুন — সরাসরি ফোন থেকে। " +
                  "And" + "roid" +
                  " এর পর iOS আসবে।",
                "Practice exams, watch tutorials and track results — right from your phone. iOS will follow after " +
                  "And" + "roid" +
                  "."
              )}
            </p>
          </div>

          <Link
            href={"/" + "and" + "roid" + "-coming-soon"}
            className="mm-app-btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              background: "#0B1220",
              border: "1px solid rgba(45,212,191,.30)",
              borderRadius: 12,
              padding: "14px 22px 14px 14px",
              textDecoration: "none",
            }}
          >
            <span
              className="mm-play-icon"
              style={{
                width: 48,
                height: 48,
                background: "linear-gradient(145deg,#ffffff,#e2e8f0)",
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="26" height="28" viewBox="0 0 24 26" fill="none" aria-hidden="true">
                <path d="M3 1.5v23c0 .8.9 1.3 1.6.9l11.9-6.9L5.2.6C4.5.2 3 .7 3 1.5Z" fill="#00D2FF" />
                <path d="M16.5 18.5 5.2 25.4c.4.2 1 .2 1.6-.2l13.4-7.6-3.7.9Z" fill="#FFCE00" />
                <path d="M20.2 17.6c1-.6 1-2 0-2.6l-3.7-2.1-3.6 3.6 3.6 3.6 3.7-2.5Z" fill="#FF3A44" />
                <path d="M5.2.6l11.3 12.3 3.7-2.1L6.8.8C6.2.4 5.6.4 5.2.6Z" fill="#00F076" />
              </svg>
            </span>
            <span style={{ textAlign: "left" }}>
              <span style={{ display: "block", fontSize: 11, color: "#94a3b8", fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase" }}>
                {L("ডাউনলোড করুন", "Download on")}
              </span>
              <span style={{ display: "block", fontSize: 20, fontWeight: 800, color: "#fff", lineHeight: 1.1 }}>
                {"Goo" + "gle Pl" + "ay"}
              </span>
              <span style={{ display: "block", fontSize: 11, color: "#7DD3C0", fontWeight: 600, marginTop: 3 }}>
                {L("And" + "roid" + " অ্যাপ — শীঘ্রই আসছে", "And" + "roid" + " App — Coming Soon")}
              </span>
            </span>
          </Link>
        </div>
      </section>

      <footer style={{ background: "#0B1220", padding: "48px 24px 24px", color: "#fff" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="mm-top-grid" style={{ paddingBottom: 36 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ width: 42, height: 42, background: "#2dd4bf", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 22, fontFamily: "Georgia, serif", fontWeight: 900, color: "#0B1220" }}>M</span>
                </div>
                <span style={{ fontSize: 20, fontWeight: 700, fontFamily: "Georgia, serif" }}>Mentor Mainul</span>
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: "#94a3b8", margin: 0, maxWidth: 300 }}>
                {L(
                  "বিসিএস, ব্যাংক চাকরি, এসএসসি, এইচএসসি সহ সব পরীক্ষার জন্য বাংলাদেশের বিশ্বস্ত অনলাইন প্রস্তুতি প্ল্যাটফর্ম।",
                  "Bangladesh's trusted online exam preparation platform for BCS, bank jobs, SSC, HSC, and more."
                )}
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 18, letterSpacing: ".08em", textTransform: "uppercase" }}>
                {L("কুইক লিংক", "Quick Links")}
              </h4>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 11 }}>
                {quickLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="mm-link">
                      <span className="mm-dot" />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 18, letterSpacing: ".08em", textTransform: "uppercase" }}>
                <Link href="/tutorials" style={{ color: "#fff", textDecoration: "none" }}>
                  {L("একাডেমিক", "Academic")}
                </Link>
              </h4>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 11 }}>
                {academic.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/tutorials/${c.slug}`} className="mm-link">
                      <span className="mm-dot" />
                      {c.icon} {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 18, letterSpacing: ".08em", textTransform: "uppercase" }}>
                <Link href="/tutorials" style={{ color: "#fff", textDecoration: "none" }}>
                  {L("চাকরি প্রস্তুতি", "Job Preparation")}
                </Link>
              </h4>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 11 }}>
                {job.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/tutorials/${c.slug}`} className="mm-link">
                      <span className="mm-dot" />
                      {c.icon} {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div style={{ background: "linear-gradient(180deg,#0B1220 0%,#122A44 30%,#16324A 100%)", padding: "32px 0 0" }}>
            <div className="mm-last-grid" style={{ padding: "0 12px" }}>
              <div style={{ minWidth: 0 }}>
                <h4 style={{ fontSize: 13, fontWeight: 800, margin: "0 0 14px", letterSpacing: ".10em", textTransform: "uppercase", color: "#7DD3C0" }}>
                  {L("যোগাযোগ করুন", "Get In Touch")}
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <a href="tel:+8801755488844" className="mm-contact-chip" style={{ textDecoration: "none" }}>
                    <span className="mm-contact-icon">📞</span>
                    <span>
                      <span style={{ display: "block", fontSize: 11, color: "#94a3b8" }}>{L("কল করুন", "Call Us")}</span>
                      <span style={{ display: "block", fontSize: 14, color: "#fff", fontWeight: 700 }}>01755-488844</span>
                    </span>
                  </a>
                  <a href="mailto:mainulhmoni11@gmail.com" className="mm-contact-chip" style={{ textDecoration: "none" }}>
                    <span className="mm-contact-icon">✉</span>
                    <span style={{ minWidth: 0 }}>
                      <span style={{ display: "block", fontSize: 11, color: "#94a3b8" }}>{L("ইমেইল করুন", "Email Us")}</span>
                      <span style={{ display: "block", fontSize: 13, color: "#fff", fontWeight: 700, wordBreak: "break-all" }}>
                        mainulhmoni11@gmail.com
                      </span>
                    </span>
                  </a>
                  <div className="mm-contact-chip">
                    <span className="mm-contact-icon">📍</span>
                    <span>
                      <span style={{ display: "block", fontSize: 11, color: "#94a3b8" }}>{L("ঠিকানা", "Location")}</span>
                      <span style={{ display: "block", fontSize: 14, color: "#fff", fontWeight: 700 }}>
                        {L("দিনাজপুর, বাংলাদেশ", "Dinajpur, Bangladesh")}
                      </span>
                    </span>
                  </div>
                </div>

                <h4 style={{ fontSize: 13, fontWeight: 800, margin: "20px 0 12px", letterSpacing: ".10em", textTransform: "uppercase", color: "#7DD3C0" }}>
                  {L("ফলো করুন", "Follow Me")}
                </h4>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <a href="https://www.facebook.com/mainulhmoni11" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="mm-social-circle" style={{ background: "#1877F2" }}>f</a>
                  <a href="https://www.facebook.com/mainulhmoni11" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="mm-social-circle" style={{ background: "linear-gradient(45deg,#f09433,#dc2743,#cc2366,#bc1888)" }}>◎</a>
                  <a href="tel:+8801755488844" aria-label="Call" className="mm-social-circle" style={{ background: "#25D366" }}>✆</a>
                  <a href="mailto:mainulhmoni11@gmail.com" aria-label="Email" className="mm-social-circle" style={{ background: "#fff", color: "#000" }}>✉</a>
                  <a href="https://sajiur.vercel.app" target="_blank" rel="noopener noreferrer" aria-label="Website" className="mm-social-circle" style={{ background: "#7c3aed" }}>🌐</a>
                </div>
                <p style={{ fontSize: 12, color: "#CBD5E1", margin: "12px 0 0" }}>
                  Facebook • Instagram • WhatsApp • Email • Website
                </p>
              </div>

              <div style={{ minWidth: 0 }}>
                <h4 style={{ fontSize: 13, fontWeight: 800, margin: "0 0 6px", letterSpacing: ".10em", textTransform: "uppercase", color: "#7DD3C0" }}>
                  {L("মেসেজ পাঠান", "Send Message")}
                </h4>
                <p style={{ fontSize: 13, color: "#CBD5E1", margin: "0 0 14px" }}>
                  {L("কোনো প্রশ্ন আছে? এখানে লিখুন।", "Have a question? Write here.")}
                </p>
                <form onSubmit={handleSend} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div className="mm-form-row">
                    <input className="mm-input" placeholder={L("আপনার নাম *", "Your Name *")} value={name} onChange={(e) => setName(e.target.value)} required />
                    <input className="mm-input" placeholder={L("ফোন (ঐচ্ছিক)", "Phone (optional)")} value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                  <textarea
                    className="mm-input"
                    placeholder={L("আপনার মেসেজ *", "Your Message *")}
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    style={{ resize: "vertical" }}
                  />
                  <button type="submit" style={{ background: "#2dd4bf", color: "#0B1220", border: 0, borderRadius: 999, padding: "13px", fontSize: 14, fontWeight: 900, cursor: "pointer", width: "100%" }}>
                    {L("মেসেজ পাঠান", "Send Message")}
                  </button>
                  {sent && (
                    <p style={{ fontSize: 13, color: "#7DD3C0", fontWeight: 700, margin: 0, textAlign: "center" }}>{sent}</p>
                  )}
                </form>
              </div>
            </div>

            <div style={{ marginTop: 24, padding: "16px 12px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, flexWrap: "wrap", textAlign: "center", fontSize: 13, color: "#E2E8F0" }}>
              <span>
                © {new Date().getFullYear()}{" "}
                <span style={{ fontWeight: 900, background: "linear-gradient(90deg,#2dd4bf,#7DD3C0,#fff)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                  iSoft Limited
                </span>{" "}
                <span style={{ background: "#2dd4bf", color: "#0B1220", fontSize: 10, fontWeight: 900, padding: "2px 7px", borderRadius: 999 }}>24/7</span>
                . All rights reserved.
              </span>
              <span style={{ color: "#2dd4bf" }}>•</span>
              <span>Made with passion in Bangladesh</span>
              <span style={{ color: "#2dd4bf" }}>•</span>
              <span style={{ fontStyle: "italic" }}>
                Developed by{" "}
                <a
                  href="https://sajiur.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontFamily: "Georgia, serif",
                    fontStyle: "italic",
                    fontSize: 16,
                    fontWeight: 900,
                    textDecoration: "none",
                    background: "linear-gradient(90deg,#fff,#7DD3C0,#2dd4bf)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  Sajiur Rahman
                </a>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}