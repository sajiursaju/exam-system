"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { errMsg } from "@/lib/format";
import { Notice } from "@/components/ui";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(""); setLink(""); setBusy(true);
    try {
      const r = await api<{ message: string; resetLink?: string }>("/auth/forgot-password", { body: { email } });
      setMsg(r.message);
      if (r.resetLink) setLink(r.resetLink);
    } catch (err) { setMsg(errMsg(err)); } finally { setBusy(false); }
  }
  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "32px 16px", background: "#0B1220", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 440, background: "#10263A", border: "1px solid rgba(125,211,192,.25)", borderRadius: 20, padding: "32px 28px" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: "#fff", margin: 0 }}>Forgot password?</h1>
          <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>Enter your account email. We will send reset link.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 6 }}>Email address</label>
            <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: "100%", padding: "12px 14px", borderRadius: 12, background: "#0B1220", border: "1px solid #334155", color: "#fff", fontSize: 15 }} />
          </div>
          {msg && <Notice tone="bad">{msg}</Notice>}
          {link && (
            <div style={{ padding: 12, borderRadius: 12, background: "rgba(45,212,191,.12)", border: "1px solid #2dd4bf", fontSize: 13, wordBreak: "break-all", color: "#fff" }}>
              <b>DEV Reset Link:</b><br /><Link href={link} style={{ color: "#2dd4bf", fontWeight: 700 }}>Click here to reset →</Link>
            </div>
          )}
          <button disabled={busy} style={{ width: "100%", padding: 13, background: "#2dd4bf", color: "#0B1220", fontWeight: 800, borderRadius: 999, border: "none", cursor: "pointer" }}>{busy ? "Sending..." : "Send reset link →"}</button>
        </form>
        <p style={{ textAlign: "center", marginTop: 18, fontSize: 13 }}><Link href="/login" style={{ color: "#2dd4bf", fontWeight: 600 }}>← Back to login</Link></p>
      </div>
    </div>
  );
}