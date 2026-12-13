"use client";
import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { errMsg } from "@/lib/format";
import { Notice } from "@/components/ui";

function ResetInner() {
  const router = useRouter();
  const token = useSearchParams().get("token") || "";
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (pw.length < 8) return setMsg("Password must be 8+ characters");
    if (pw !== pw2) return setMsg("Passwords do not match");
    setBusy(true);
    try {
      const r = await api<{ message: string }>("/auth/reset-password", { body: { token, password: pw } });
      setMsg(r.message);
      setTimeout(() => router.replace("/login"), 1200);
    } catch (err) { setMsg(errMsg(err)); setBusy(false); }
  }
  if (!token) return <div style={{ padding: 20, background: "#0B1220", minHeight: "100vh", color: "#fff" }}><Notice tone="bad">Invalid link. Request a new one from <Link href="/forgot-password">Forgot password</Link></Notice></div>;
  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "32px 16px", background: "#0B1220", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 440, background: "#10263A", border: "1px solid rgba(125,211,192,.25)", borderRadius: 20, padding: "32px 28px" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: "#fff", margin: 0 }}>Set new password</h1>
          <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>Link is valid for 1 hour.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div><label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 6 }}>New password</label><input type="password" required value={pw} onChange={(e) => setPw(e.target.value)} style={{ width: "100%", padding: "12px 14px", borderRadius: 12, background: "#0B1220", border: "1px solid #334155", color: "#fff", fontSize: 15 }} /></div>
          <div><label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 6 }}>Confirm password</label><input type="password" required value={pw2} onChange={(e) => setPw2(e.target.value)} style={{ width: "100%", padding: "12px 14px", borderRadius: 12, background: "#0B1220", border: "1px solid #334155", color: "#fff", fontSize: 15 }} /></div>
          {msg && <Notice tone="bad">{msg}</Notice>}
          <button disabled={busy} style={{ width: "100%", padding: 13, background: "#2dd4bf", color: "#0B1220", fontWeight: 800, borderRadius: 999, border: "none", cursor: "pointer" }}>{busy ? "Saving..." : "Save new password →"}</button>
        </form>
      </div>
    </div>
  );
}
export default function ResetPage() { return <Suspense><ResetInner /></Suspense>; }