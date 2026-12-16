"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { errMsg } from "@/lib/format";
import { Notice } from "@/components/ui";
import { useLang } from "@/lib/language-context";

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "12px 14px", borderRadius: 12,
  background: "#0B1220", border: "1px solid #334155",
  color: "#fff", fontSize: 15, outline: "none",
};

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 6,
};

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLang();

  // ✅ FIX 1: Read ?next= first - Hero sends /register?role=student&next=/free-exam/xxx
  const nextParam = searchParams.get("next") || "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [institute, setInstitute] = useState("");
  const [targetExam, setTargetExam] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);

  // ✅ Where to go after register - Priority: ?next > localStorage > /books
  function getRedirectUrl() {
    if (nextParam && nextParam.startsWith("/")) return nextParam;
    const back = localStorage.getItem("redirectAfterLogin") || "";
    if (back && back.startsWith("/")) return back;
    return "/books";
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!targetExam) {
      setError(lang === "bn" ? "আপনার ক্লাস বা পরীক্ষার ক্যাটাগরি বেছে নিন।" : "Please select your class or exam category.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      // 1. Register
      const res: any = await api("/auth/register", {
        body: {
          name,
          email,
          password,
          role: "STUDENT",
          phone: phone || undefined,
          institute: institute || undefined,
          targetExam,
        },
      });

      // 2. If backend returns token directly, save it
      const directToken = res?.token || res?.accessToken || res?.data?.token || "";
      if (directToken) {
        localStorage.setItem("token", directToken);
        if (res?.user) localStorage.setItem("user", JSON.stringify(res.user));
        document.cookie = `token=${directToken}; path=/`;
      } else {
        // 3. Auto-login - don't make student login again manually
        try {
          const login: any = await api("/auth/login", {
            body: { email, password },
          });
          const token = login?.token || login?.accessToken || login?.data?.token || "";
          if (token) {
            localStorage.setItem("token", token);
            if (login?.user) localStorage.setItem("user", JSON.stringify(login.user));
            document.cookie = `token=${token}; path=/`;
          }
        } catch {
          // Login failed - still show success, student can login manually
        }
      }

      setDone(res.message || (lang === "bn" ? "অ্যাকাউন্ট তৈরি হয়েছে!" : "Account created!"));

      // 4. ✅ FIX: Go to ?next= (Free Exam / Checkout) - not just /books
      setTimeout(() => {
        const dest = getRedirectUrl();
        localStorage.removeItem("redirectAfterLogin");
        router.push(dest);
      }, 1200);

    } catch (err) {
      setError(errMsg(err));
    }
    setBusy(false);
  }

  if (done) {
    const dest = getRedirectUrl();
    const destLabel = dest.includes("free-exam")
      ? (lang === "bn" ? "ফ্রি পরীক্ষায় নিয়ে যাচ্ছি..." : "Taking you to FREE Exam...")
      : dest.includes("checkout")
      ? (lang === "bn" ? "চেকআউটে নিয়ে যাচ্ছি..." : "Taking you to Checkout...")
      : (lang === "bn" ? "বইয়ের পেজে নিয়ে যাচ্ছি..." : "Taking you to Books page...");
    return (
      <div style={{ minHeight: "100vh", margin: "-24px", padding: "32px 16px", background: "#0B1220", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: "100%", maxWidth: 440, background: "#10263A", border: "1px solid rgba(125,211,192,.25)", borderRadius: 20, padding: "32px 28px", textAlign: "center" }}>
          <div style={{ fontSize: 48 }}>✅</div>
          <h1 style={{ color: "#fff", fontSize: 22, fontWeight: 900, margin: "12px 0" }}>{lang === "bn" ? "অ্যাকাউন্ট তৈরি হয়েছে!" : "Account Created!"}</h1>
          <Notice tone="good">{done}</Notice>
          <p style={{ fontSize: 14, color: "#cbd5e1", marginTop: 16 }}>
            {lang === "bn" ? "অটো লগইন হচ্ছে..." : "Auto-login in progress..."} {destLabel}
          </p>
          <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 8 }}>
            <Link href={dest} style={{ color: "#2dd4bf", fontWeight: 700 }}>{lang === "bn" ? "এগিয়ে যান →" : "Continue →"}</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "32px 16px", background: "#0B1220", display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 480, background: "#10263A", border: "1px solid rgba(125,211,192,.25)", borderRadius: 20, padding: "32px 28px", boxShadow: "0 20px 60px rgba(0,0,0,.5)" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 56, height: 56, borderRadius: 16, background: "linear-gradient(135deg,#2dd4bf,#7DD3C0)", fontSize: 26, fontWeight: 900, color: "#0B1220" }}>M</div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: "#fff", margin: "12px 0 0" }}>{lang === "bn" ? "স্টুডেন্ট অ্যাকাউন্ট তৈরি করুন" : "Create Student Account"}</h1>
          <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>
            {nextParam.includes("free-exam")
              ? (lang === "bn" ? "সাইন আপ করলেই ফ্রি পরীক্ষা শুরু হবে।" : "Sign up and your FREE exam will start.")
              : nextParam.includes("checkout")
              ? (lang === "bn" ? "সাইন আপ করলেই চেকআউটে যাবেন।" : "Sign up and you will go to Checkout.")
              : (lang === "bn" ? "আপনার তথ্য পূরণ করুন। তাৎক্ষণিক লগইন - অপেক্ষা নেই, অনুমোদন লাগবে না।" : "Fill in your details. Instant login - no waiting, no approval.")}
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label style={labelStyle} htmlFor="name">{lang === "bn" ? "পুরো নাম *" : "Full Name *"}</label>
            <input id="name" required minLength={2} maxLength={100} placeholder={lang === "bn" ? "আপনার পুরো নাম" : "Your full name"} value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle} htmlFor="email">{lang === "bn" ? "ইমেইল *" : "Email *"}</label>
            <input id="email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle} htmlFor="password">{lang === "bn" ? "পাসওয়ার্ড *" : "Password *"}</label>
            <div style={{ position: "relative" }}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required minLength={8} maxLength={72} autoComplete="new-password"
                placeholder={lang === "bn" ? "কমপক্ষে ৮ অক্ষর" : "At least 8 characters"}
                value={password} onChange={(e) => setPassword(e.target.value)}
                style={{ ...inputStyle, paddingRight: 48 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                title={showPassword ? "Hide password" : "Show password"}
                style={{
                  position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)",
                  width: 36, height: 36, borderRadius: 10, border: "none",
                  background: "transparent", cursor: "pointer", fontSize: 18, lineHeight: 1,
                }}
              >
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>
            <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 6 }}>{lang === "bn" ? "কমপক্ষে ৮ অক্ষর। দেখতে চোখে ক্লিক করুন।" : "At least 8 characters. Click eye to show."}</p>
          </div>

          <div>
            <label style={labelStyle} htmlFor="phone">{lang === "bn" ? "ফোন নম্বর" : "Phone Number"}</label>
            <input id="phone" type="tel" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle} htmlFor="institute">{lang === "bn" ? "স্কুল / কলেজ / প্রতিষ্ঠান" : "School / College / Institution"}</label>
            <input id="institute" placeholder={lang === "bn" ? "আপনি কোথায় পড়েন?" : "Where do you study?"} value={institute} onChange={(e) => setInstitute(e.target.value)} style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle} htmlFor="targetExam">
              {lang === "bn" ? "আপনার ক্লাস / পরীক্ষার ক্যাটাগরি *" : "Your Class / Exam Category *"}
              <span style={{ fontSize: 11, color: "#94a3b8", marginLeft: 6, fontWeight: 400 }}>{lang === "bn" ? "শুধু এই ক্যাটাগরির পরীক্ষা দেখবেন" : "You will only see exams for this category"}</span>
            </label>
            <select id="targetExam" name="targetExam" required value={targetExam} onChange={(e) => setTargetExam(e.target.value)} style={{ ...inputStyle, appearance: "none", cursor: "pointer" }}>
              <option value="" style={{ background: "#0B1220" }}>{lang === "bn" ? "— আপনার ক্লাস বা পরীক্ষা বেছে নিন —" : "— Select your class or exam —"}</option>
              <option value="Class 9-10" style={{ background: "#0B1220" }}>SSC (Class 9-10)</option>
              <option value="HSC 11-12" style={{ background: "#0B1220" }}>HSC (11-12)</option>
              <option value="English (Basic to Advance)" style={{ background: "#0B1220" }}>English (Basic to Advance)</option>
              <option value="Admission" style={{ background: "#0B1220" }}>Admission</option>
              <option value="Nursing" style={{ background: "#0B1220" }}>Nursing</option>
              <option value="Primary Teacher" style={{ background: "#0B1220" }}>Primary Teacher</option>
              <option value="BCS" style={{ background: "#0B1220" }}>BCS Preparation</option>
              <option value="Bank Job" style={{ background: "#0B1220" }}>Bank Job</option>
              <option value="Niyogon" style={{ background: "#0B1220" }}>Niyogon Poriksha</option>
              <option value="All Job Preparation" style={{ background: "#0B1220" }}>All Job Preparation</option>
              <option value="AI & Software Development" style={{ background: "#0B1220" }}>AI & Software Development</option>
              <option value="Other" style={{ background: "#0B1220" }}>Other</option>
            </select>
          </div>

          {error && <Notice tone="bad">{error}</Notice>}

          <button disabled={busy} style={{ width: "100%", padding: 13, fontSize: 15, fontWeight: 800, background: "#2dd4bf", color: "#0B1220", border: "none", borderRadius: 999, cursor: "pointer" }}>
            {busy ? (lang === "bn" ? "অ্যাকাউন্ট তৈরি হচ্ছে..." : "Creating account...") : (lang === "bn" ? "স্টুডেন্ট হিসেবে রেজিস্টার করুন" : "Register as Student")}
          </button>
        </form>

        <p style={{ marginTop: 16, textAlign: "center", fontSize: 14, color: "#94a3b8" }}>
          {lang === "bn" ? "ইতিমধ্যে রেজিস্টার করেছেন? " : "Already registered? "}
          <Link href={nextParam ? `/login?next=${encodeURIComponent(nextParam)}` : "/login"} style={{ color: "#2dd4bf", fontWeight: 700 }}>{lang === "bn" ? "লগইন করুন →" : "Log in →"}</Link>
        </p>
        <p style={{ marginTop: 8, textAlign: "center", fontSize: 13 }}>
          <Link href="/" style={{ color: "#94a3b8" }}>{lang === "bn" ? "← হোমে ফিরুন" : "← Back to Home"}</Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}