"use client";

import Link from "next/link";
import { useLang } from "@/lib/language-context";

function AndroidIcon({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="【entity-Android¦canonical_name=Android】">
      <path d="M7.2 3.8 5.6 1.9a.55.55 0 0 1 .85-.7l1.7 2A11.4 11.4 0 0 1 12 2.8c1.37 0 2.68.24 3.9.68l1.7-2a.55.55 0 1 1 .85.7l-1.6 1.9A7.2 7.2 0 0 1 19 9H5a7.2 7.2 0 0 1 2.2-5.2Z" fill="#fff"/>
      <circle cx="9" cy="6.4" r="1" fill="#16a34a"/>
      <circle cx="15" cy="6.4" r="1" fill="#16a34a"/>
      <path d="M5 10h14v6.2a1.8 1.8 0 0 1-1.8 1.8H16v3a1.7 1.7 0 1 1-3.4 0v-3h-1.2v3a1.7 1.7 0 1 1-3.4 0v-3H6.8A1.8 1.8 0 0 1 5 16.2V10Z" fill="#fff"/>
      <rect x="2.4" y="10" width="2.1" height="6.4" rx="1.05" fill="#fff"/>
      <rect x="19.5" y="10" width="2.1" height="6.4" rx="1.05" fill="#fff"/>
    </svg>
  );
}

function PlayIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-label="Google Play">
      <path d="M4 2.5v19l11-9.5L4 2.5Z" fill="#00d2ff"/>
      <path d="M15 12 4 2.5c.5-.4 1.3-.4 2.2.1l11 6.2L15 12Z" fill="#00f076"/>
      <path d="m17.2 8.8 2.9 1.7c1 .6 1 1.7 0 2.3l-2.9 1.7L15 12l2.2-3.2Z" fill="#ffce00"/>
      <path d="M15 12l2.2 2.5-11 6.9c-.9.5-1.7.5-2.2.1L15 12Z" fill="#ff3a44"/>
    </svg>
  );
}

export default function AndroidComingSoonPage() {
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);

  const features = [
    "📝 " + L("অনলাইন পরীক্ষা", "Online Exams"),
    "🎬 " + L("ভিডিও টিউটোরিয়াল", "Video Tutorials"),
    "📊 " + L("রেজাল্ট অ্যানালিটিক্স", "Result Analytics"),
    "📢 " + L("নোটিশ অ্যালার্ট", "Notice Alerts"),
    "🔐 " + L("নিরাপদ লগইন", "Secure Login"),
    "📱 " + L("অফলাইন মোড", "Offline Mode"),
  ];

  return (
    <main style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #020617 0%, #0f172a 50%, #0d2d1a 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "40px 24px", textAlign: "center",
    }}>
      <div style={{ maxWidth: "560px", width: "100%" }}>

        <div style={{
          width: "110px", height: "110px",
          background: "linear-gradient(145deg, #4ade80 0%, #22c55e 45%, #15803d 100%)",
          borderRadius: "32px",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 32px",
          boxShadow: "0 20px 55px rgba(34,197,94,0.38), inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -8px 18px rgba(0,0,0,0.18)",
          border: "1px solid rgba(255,255,255,0.25)",
          animation: "floatIcon 3s ease-in-out infinite",
        }}>
          <AndroidIcon size={64} />
        </div>

        <div style={{
          display: "inline-flex", alignItems: "center", gap: "8px",
          background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)",
          borderRadius: "999px", padding: "6px 20px",
          fontSize: "12px", fontWeight: 700, color: "#22c55e",
          marginBottom: "24px", textTransform: "uppercase", letterSpacing: "0.1em",
        }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#22c55e", display: "inline-block", animation: "pulse 1.5s ease-in-out infinite" }} />
          {L("তৈরি হচ্ছে", "In Development")}
        </div>

        <h1 style={{ fontSize: "clamp(28px, 5vw, 46px)", fontWeight: 900, color: "#fff", fontFamily: "serif", margin: "0 0 16px", lineHeight: 1.2 }}>
          {L("অ্যান্ড্রয়েড অ্যাপ", "Android App")}<br />
          <span style={{ color: "#22c55e" }}>{L("শীঘ্রই আসছে", "Coming Soon")}</span>
        </h1>

        <p style={{ fontSize: "16px", color: "#94a3b8", lineHeight: 1.8, marginBottom: "40px" }}>
          {L("আমরা অফিসিয়াল", "We are building the official")} <strong style={{ color: "#fff" }}>Mr Exam Mentor Mainul</strong> {L("অ্যান্ড্রয়েড অ্যাপ তৈরি করছি। পরীক্ষা প্র্যাকটিস, টিউটোরিয়াল দেখা, রেজাল্ট দেখা ও নোটিফিকেশন, সব আপনার ফোন থেকে।", "Android app. Practice exams, watch tutorials, check results and get notifications, all from your phone.")}
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center", marginBottom: "40px" }}>
          {features.map((f) => (
            <span key={f} style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "999px", padding: "7px 16px", fontSize: "13px", color: "#cbd5e1", fontWeight: 500 }}>{f}</span>
          ))}
        </div>

        <div>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "14px",
            background: "linear-gradient(145deg, #111827, #1e293b)",
            border: "1.5px solid rgba(34,197,94,0.35)",
            borderRadius: "16px", padding: "14px 30px 14px 18px",
            marginBottom: "32px", opacity: 0.92,
            boxShadow: "0 14px 36px rgba(0,0,0,0.35)",
          }}>
            <div style={{
              width: "52px", height: "52px", background: "#fff",
              borderRadius: "13px", display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)",
            }}>
              <PlayIcon size={32} />
            </div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {L("পাওয়া যাবে", "Get it on")}
              </div>
              <div style={{ fontSize: "22px", fontWeight: 800, color: "#fff", lineHeight: 1.1 }}>Google Play</div>
              <div style={{ fontSize: "11px", color: "#22c55e", fontWeight: 700, marginTop: "3px" }}>
                {L("শীঘ্রই পাওয়া যাবে", "Available soon")}
              </div>
            </div>
          </div>
        </div>

        <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "32px" }}>
          {L("অ্যান্ড্রয়েড চালুর পর iOS সংস্করণ আসবে।", "iOS version will follow after the Android launch.")}
        </p>

        <div>
          <Link href="/" style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.3)",
            color: "#2dd4bf", padding: "12px 28px", borderRadius: "10px",
            fontSize: "14px", fontWeight: 600, textDecoration: "none",
          }}>
            ← {L("হোমে ফিরুন", "Back to Home")}
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.5); }
        }
        @keyframes floatIcon {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </main>
  );
}