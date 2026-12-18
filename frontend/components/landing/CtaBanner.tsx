"use client";

import Link from "next/link";
import { useLang } from "@/lib/language-context";

export default function CtaBanner() {
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);

  return (
    <section style={{
      background: "linear-gradient(135deg, #0d5c5c 0%, #0f172a 100%)",
      padding: "72px 24px", textAlign: "center",
    }}>
      <div style={{ maxWidth: "700px", margin: "0 auto" }}>
        <h2 style={{
          fontSize: "clamp(26px, 4vw, 42px)",
          fontWeight: 800, color: "#fff",
          fontFamily: "serif", margin: 0,
        }}>
          {L("পরের পরীক্ষায় সেরা হতে প্রস্তুত?", "Ready to ace your next exam?")}
        </h2>
        <p style={{
          color: "rgba(255,255,255,0.7)", fontSize: "17px",
          marginTop: "16px", lineHeight: 1.7,
        }}>
          {L("হাজারো শিক্ষার্থী ইতিমধ্যে মেন্টর মাইনুলের সাথে প্রস্তুতি নিচ্ছে। আজই রেজিস্টার করুন এবং আপনার প্রথম ফ্রি পরীক্ষা শুরু করুন।", "Join thousands of students already preparing with Mentor Mainul. Register today and start your first free exam.")}
        </p>
        <div style={{
          display: "flex", gap: "16px",
          justifyContent: "center", marginTop: "36px", flexWrap: "wrap",
        }}>
          <Link href="/login" style={{
            background: "#2dd4bf", color: "#0f172a",
            padding: "14px 36px", borderRadius: "10px",
            fontWeight: 700, fontSize: "16px",
            textDecoration: "none", display: "inline-block",
          }}>
            {L("ফ্রিতে শুরু করুন →", "Get Started Free →")}
          </Link>
          <Link href="/#demo" style={{
            background: "rgba(255,255,255,0.1)",
            border: "1.5px solid rgba(255,255,255,0.3)",
            color: "#fff", padding: "14px 36px",
            borderRadius: "10px", fontWeight: 600,
            fontSize: "16px", textDecoration: "none",
            display: "inline-block",
          }}>
            {L("ডেমো দেখুন", "Request Demo")}
          </Link>
        </div>
      </div>
    </section>
  );
}