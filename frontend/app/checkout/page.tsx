"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useLang } from "@/lib/language-context";
import PaymentBox, { usePaymentSettings } from "@/components/PaymentBox";

const TEXT = {
  en: {
    title: "Checkout",
    back: "Back to Packages",
    summary: "Order Summary",
    category: "Category",
    package: "Package",
    duration: "Duration",
    total: "Total to Pay",
    name: "Full Name",
    phone: "Phone Number",
    confirm: "Confirm Enroll",
    success: "Enroll Request Sent! Admin will verify your payment.",
    loginNeed: "Buy korte hole age Sign Up / Login korte hobe!",
    autoFilled: "Auto-filled from your account - you can change it",
  },
  bn: {
    title: "চেকআউট",
    back: "প্যাকেজে ফিরে যান",
    summary: "অর্ডার সামারি",
    category: "ক্যাটাগরি",
    package: "প্যাকেজ",
    duration: "মেয়াদ",
    total: "মোট পেমেন্ট",
    name: "পুরো নাম",
    phone: "ফোন নম্বর",
    confirm: "এনরোল কনফার্ম করুন",
    success: "এনরোল রিকোয়েস্ট পাঠানো হয়েছে! অ্যাডমিন পেমেন্ট ভেরিফাই করবে।",
    loginNeed: "কিনতে হলে আগে Sign Up / Login করতে হবে!",
    autoFilled: "আপনার অ্যাকাউন্ট থেকে অটো-ফিল হয়েছে - চাইলে বদলাতে পারবেন",
  },
};

function getToken(): string {
  if (typeof window === "undefined") return "";
  const t = localStorage.getItem("token") || localStorage.getItem("accessToken") || localStorage.getItem("adminToken") || "";
  if (t) return t;
  const m = document.cookie.match(/(?:^|; )token=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "";
}

// Read saved user from Sign Up / Login
function getSavedUser() {
  try {
    const raw = localStorage.getItem("user") || localStorage.getItem("currentUser") || localStorage.getItem("authUser") || "";
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

const ALL_PACKAGES: any = {
  "exam-1m": { name: "Exam", price: 79, duration: "1 Month" },
  "exam-3m": { name: "Exam", price: 199, duration: "3 Months" },
  "exam-6m": { name: "Exam", price: 399, duration: "6 Months" },
  "exam-1y": { name: "Exam", price: 799, duration: "1 Year" },
  "ai-frontend": { name: "Frontend Live", price: 1999, duration: "2 Months" },
  "ai-fullstack": { name: "Full Stack + AI", price: 3499, duration: "4 Months" },
  "ai-pro": { name: "Complete Pro - AI Agent", price: 5999, duration: "6 Months" },
};

function CheckoutInner() {
  const { lang } = useLang();
  const tr = TEXT[lang === "bn" ? "bn" : "en"];
  const router = useRouter();
  const params = useSearchParams();
  const category = params.get("category") || "";
  const pkgId = params.get("package") || "";
  const type = params.get("type") || "exam";

  const pkg = ALL_PACKAGES[pkgId] || { name: pkgId, price: 0, duration: "" };
  const total = Number(pkg.price || 0);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [trxId, setTrxId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // ONE FILE - PaymentBox
  const pay = usePaymentSettings();
  const { payment, activeEnabled, activeLabel } = pay;

  useEffect(() => {
    setIsLoggedIn(!!getToken());
    autoFillUser();
  }, []);

  // ✅ AUTO-FILL - No typing again
  async function autoFillUser() {
    // 1. Try localStorage first - instant
    const saved = getSavedUser();
    if (saved) {
      if (saved.name && !name) setName(saved.name);
      if ((saved.phone || saved.phoneNumber || saved.mobile) && !phone) setPhone(saved.phone || saved.phoneNumber || saved.mobile);
      if (saved.name || saved.phone) return;
    }
    // 2. Try backend /auth/me - if localStorage empty
    try {
      const me: any = await api("/auth/me").catch(() => null);
      const u = me?.user || me?.data || me;
      if (u) {
        if (u.name) setName(u.name);
        if (u.phone || u.phoneNumber || u.mobile) setPhone(u.phone || u.phoneNumber || u.mobile);
      }
    } catch {}
  }

  function goToSignup() {
    router.push("/register?role=student&next=" + encodeURIComponent(`/checkout?category=${category}&package=${pkgId}&type=${type}`));
  }

  async function checkout() {
    setError("");
    const token = getToken();
    if (!token) {
      setError(tr.loginNeed);
      return;
    }
    if (!name.trim()) { setError("Please enter your name."); return; }
    if (!phone.trim() || String(phone).replace(/[^0-9]/g, "").length < 11) { setError("Please enter valid phone number (11 digits)."); return; }
    if (!activeEnabled) { setError(`${activeLabel} is currently OFF. Please choose another payment.`); return; }
    if (!trxId.trim()) { setError("Please enter Transaction ID (TrxID)."); return; }

    setLoading(true);
    try {
      await api("/payments/enroll", {
        method: "POST",
        body: { category, package: pkgId, type, name: name.trim(), phone: phone.trim(), paymentMethod: payment, trxId: trxId.trim(), total },
      });
      setSuccess(tr.success);
      setTimeout(() => router.push("/student/dashboard"), 2000);
    } catch (e: any) {
      const msg = e?.message || "Checkout failed.";
      if (e?.status === 401 && !getToken()) {
        setError(tr.loginNeed);
        setTimeout(() => goToSignup(), 800);
      } else {
        setError(msg);
      }
    } finally { setLoading(false); }
  }

  const inputCls = "mt-1 w-full rounded-lg border border-white/10 bg-[#0B1220] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#2dd4bf]";

  return (
    <div className="min-h-screen bg-[#0B1220] text-white">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link href={`/tutorials/${category}/packages`} className="inline-flex rounded-xl px-4 py-2.5 text-sm font-bold text-slate-200" style={{ background: "#10263A", border: "1px solid #334155" }}>← {tr.back}</Link>
        <h1 className="mt-5 text-2xl font-black">{tr.title}</h1>

        {!isLoggedIn && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3">
            <p className="text-sm font-bold text-amber-200">🔒 {tr.loginNeed}</p>
            <button onClick={goToSignup} className="rounded-full bg-[#2dd4bf] px-5 py-2 text-sm font-black text-[#0B1220]">Sign Up / Login →</button>
          </div>
        )}

        {error && <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
        {success && <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}

        <div className="mt-5 grid gap-5 md:grid-cols-5">
          <div className="md:col-span-3 space-y-4">
            <div className="rounded-xl border border-white/10 bg-[#10263A] p-5">
              <h2 className="font-black text-white">{tr.summary}</h2>
              <div className="mt-3 space-y-2 text-sm text-slate-300">
                <p className="flex justify-between"><span>{tr.category}</span><b className="text-white">{category}</b></p>
                <p className="flex justify-between"><span>{tr.package}</span><b className="text-white">{pkg.name}</b></p>
                <p className="flex justify-between"><span>{tr.duration}</span><b className="text-white">{pkg.duration}</b></p>
                <p className="flex justify-between border-t border-white/10 pt-3 text-base"><span>{tr.total}</span><b className="text-[#2dd4bf]">৳{total}</b></p>
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-[#10263A] p-4">
              <p className="text-xs text-emerald-300">✓ {tr.autoFilled}</p>
              <div className="mt-3">
                <label className="text-sm font-bold text-slate-200">{tr.name} *</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder={tr.name} className={inputCls} />
              </div>
              <div className="mt-3">
                <label className="text-sm font-bold text-slate-200">{tr.phone} *</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" className={inputCls} />
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="rounded-xl border border-white/10 bg-[#10263A] p-5">
              <h2 className="font-black text-white">Payment</h2>
              <div className="mt-3">
                <PaymentBox total={total} trxId={trxId} setTrxId={setTrxId} {...pay} />
              </div>
              {!isLoggedIn ? (
                <button onClick={goToSignup} className="mt-4 w-full rounded-full bg-amber-400 py-2.5 text-sm font-black text-[#0B1220]">🔒 Sign Up / Login to Enroll</button>
              ) : (
                <button onClick={checkout} disabled={loading} className="mt-4 w-full rounded-full bg-[#2dd4bf] py-2.5 text-sm font-bold text-[#0B1220] disabled:opacity-60">
                  {loading ? "Placing..." : `${tr.confirm} • ৳${total}`}
                </button>
              )}
              <button onClick={() => router.push(`/tutorials/${category}/packages`)} className="mt-2 w-full rounded-full border border-white/15 bg-transparent py-2.5 text-sm font-bold text-white">Back to Packages</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-white" style={{ background: "#0B1220" }}>Loading...</div>}>
      <CheckoutInner />
    </Suspense>
  );
}