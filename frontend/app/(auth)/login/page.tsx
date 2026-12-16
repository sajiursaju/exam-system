"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { errMsg } from "@/lib/format";
import type { User } from "@/lib/types";
import { Notice } from "@/components/ui";

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "12px 14px", borderRadius: 12,
  background: "#0B1220", border: "1px solid #334155",
  color: "#fff", fontSize: 15, outline: "none",
};

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 6,
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res: any = await api("/auth/login", {
        body: { email, password },
      });

      const user: User | null = res?.user || res?.data?.user || null;
      const token: string = res?.token || res?.accessToken || res?.data?.token || "";

      if (!token || !user) {
        throw new Error("Login failed - no token returned from server");
      }

      if (String(user.role).toUpperCase() !== "STUDENT") {
        setError("This page is for students only. Staff must use the admin login.");
        setBusy(false);
        return;
      }

      // FIX 1: Token save in ALL places
      localStorage.setItem("token", token);
      localStorage.setItem("accessToken", token);
      localStorage.setItem("user", JSON.stringify(user));
      // Cookie for middleware / backend
      document.cookie = "token=" + token + "; path=/; max-age=" + 7 * 24 * 60 * 60;
      document.cookie = "accessToken=" + token + "; path=/; max-age=" + 7 * 24 * 60 * 60;

      // FIX 2: Jekhan theke aschilo sekhane back jao (Books / Cart)
      const back = localStorage.getItem("redirectAfterLogin") || "";
      localStorage.removeItem("redirectAfterLogin");

      if (back) {
        router.replace(back);
      } else {
        router.replace("/student/dashboard");
      }
      router.refresh();
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "32px 16px", background: "#0B1220", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 440, background: "#10263A", border: "1px solid rgba(125,211,192,.25)", borderRadius: 20, padding: "32px 28px", boxShadow: "0 20px 60px rgba(0,0,0,.5)" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 60, height: 60, borderRadius: 18, background: "linear-gradient(135deg,#2dd4bf,#7DD3C0)", fontSize: 30, fontWeight: 900, color: "#0B1220" }}>M</div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: "#fff", margin: "14px 0 0", lineHeight: 1.1 }}>Exam Portal</h1>
          <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>Student login - Mr Exam Mentor Mainul</p>
          <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "14px auto 0", maxWidth: 180 }}>
            <div style={{ flex: 1, height: 1, background: "rgba(125,211,192,.3)" }} />
            <span style={{ fontSize: 14 }}>🎓</span>
            <div style={{ flex: 1, height: 1, background: "rgba(125,211,192,.3)" }} />
          </div>
        </div>

        <div style={{ marginBottom: 16, padding: "10px 12px", borderRadius: 12, background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.4)", fontSize: 13, fontWeight: 600, color: "#7DD3C0", textAlign: "center" }}>
          🎯 New? <Link href="/" style={{ color: "#fff", textDecoration: "underline" }}>Test Your Base - FREE Exam</Link>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" style={labelStyle}>Email address</label>
            <input id="email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <label htmlFor="password" style={labelStyle}>Password</label>
              <Link href="/forgot-password" style={{ fontSize: 13, fontWeight: 700, color: "#2dd4bf", textDecoration: "none" }}>Forgot password?</Link>
            </div>
            <div style={{ position: "relative" }}>
              <input id="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ ...inputStyle, paddingRight: 48 }} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", width: 36, height: 36, borderRadius: 10, border: "none", background: "transparent", cursor: "pointer", fontSize: 18, lineHeight: 1 }}>
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>
          </div>
          {error && (
            <>
              <Notice tone="bad">{error}</Notice>
              {error.includes("admin login") && (
                <div style={{ textAlign: "center" }}><Link href="/admin-login" style={{ fontSize: 13, fontWeight: 700, color: "#2dd4bf" }}>Go to Admin Login →</Link></div>
              )}
            </>
          )}
          <button disabled={busy} style={{ width: "100%", padding: 13, fontSize: 15, fontWeight: 800, background: "#2dd4bf", color: "#0B1220", border: "none", borderRadius: 999, cursor: "pointer" }}>
            {busy ? "Signing in…" : "Sign in →"}
          </button>
        </form>

        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "24px 0" }}>
          <div style={{ flex: 1, height: 1, background: "#334155" }} />
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", color: "#94a3b8" }}>New here</span>
          <div style={{ flex: 1, height: 1, background: "#334155" }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Link href="/register" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", padding: 12, fontSize: 15, fontWeight: 700, borderRadius: 999, border: "1px solid #475569", color: "#fff", textDecoration: "none", background: "transparent" }}>Create a free account</Link>
          <Link href="/admin-login" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", padding: 8, fontSize: 13, fontWeight: 600, color: "#94a3b8", textDecoration: "none" }}>Staff? Go to Admin Login →</Link>
          <Link href="/" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", padding: 8, fontSize: 13, fontWeight: 600, color: "#94a3b8", textDecoration: "none" }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}