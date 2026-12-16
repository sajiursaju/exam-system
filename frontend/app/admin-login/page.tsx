"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const features = [
  "Manage exams & questions",
  "Approve student accounts",
  "View results & analytics",
];

// Find token in ANY shape: token / accessToken / jwt / data.token etc.
function findToken(obj: any): string | null {
  if (!obj || typeof obj !== "object") return null;
  const keys = ["token", "accessToken", "access_token", "jwt", "authToken", "auth_token", "bearerToken"];
  for (const k of keys) {
    if (typeof obj[k] === "string" && obj[k].length > 10) return obj[k];
  }
  // search inside data / result / payload
  for (const k of ["data", "result", "payload", "user"]) {
    if (obj[k]) {
      const t = findToken(obj[k]);
      if (t) return t;
    }
  }
  // user object itself may have token
  return null;
}

function findUser(obj: any): any {
  if (!obj || typeof obj !== "object") return null;
  if (obj.user) return obj.user;
  if (obj.data?.user) return obj.data.user;
  if (obj.data?.role) return obj.data;
  if (obj.role) return obj;
  return null;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function tryLogin(base: string) {
    const res = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const text = await res.text();
    if (text.trim().startsWith("<")) throw new Error("HTML_RETURNED");
    const data = JSON.parse(text);
    if (!res.ok) throw new Error(data?.message || data?.error || "Login failed");
    return data;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Email and password required");
      return;
    }
    setLoading(true);
    try {
      let data: any = null;
      const bases = [
        process.env.NEXT_PUBLIC_API_URL,
        "http://localhost:5000/api",
        "http://localhost:5000",
      ].filter(Boolean) as string[];

      for (const base of bases) {
        try {
          data = await tryLogin(base.replace(/\/$/, ""));
          break;
        } catch (err: any) {
          if (err.message !== "HTML_RETURNED") throw err;
          continue;
        }
      }
      if (!data) throw new Error("Backend not running. Start backend on port 5000.");

      console.log("LOGIN RESPONSE:", data);

      const token = findToken(data);
      const user = findUser(data);

      if (!token) {
        console.log("NO TOKEN - FULL RESPONSE:", JSON.stringify(data));
        throw new Error(`Login failed - no token. Backend sent: ${JSON.stringify(data).slice(0, 200)}`);
      }
      if (user?.role && !["ADMIN", "TEACHER"].includes(user.role)) {
        throw new Error("This login is for staff only");
      }
      localStorage.setItem("token", token);
      // also save other names - dashboard may look for accessToken
      localStorage.setItem("accessToken", token);
      if (user) localStorage.setItem("user", JSON.stringify(user));
      // FIX: middleware.ts checks req.cookies.get("token"), not localStorage
      // Without this cookie, middleware redirects back to /admin-login forever
      document.cookie = `token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
      document.cookie = `accessToken=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
      router.push("/admin/dashboard");
      router.refresh();
    } catch (err: any) {
      if (err.message === "HTML_RETURNED") {
        setError("Backend not running / wrong API URL. Start backend: cd backend → npm run dev");
      } else {
        setError(err?.message || "Login failed. Check email / password.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B1220] px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-teal-400/30 bg-[#10263A] shadow-[0_0_40px_rgba(45,212,191,0.15)]">
        <div className="bg-[#10263A] px-6 py-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-400/30 bg-teal-400/10 text-3xl">🎓</div>
          <h1 className="mt-3 text-2xl font-black text-white">Mentor Mainul</h1>
          <p className="mt-1 text-xs text-slate-400">Staff & Admin Portal — secure access only</p>
          <span className="mt-3 inline-flex rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text- font-bold uppercase tracking-wider text-teal-300">Secure Login</span>
        </div>

        <div className="bg-[#10263A] px-6 py-6">
          <h2 className="text-center text-xl font-extrabold text-white">Welcome Back</h2>
          <p className="mt-1 text-center text-sm text-slate-400">Sign in to access your staff dashboard.</p>

          <form onSubmit={handleSubmit} className="mt-5">
            <h3 className="text-center text-lg font-bold text-white">Staff Sign In</h3>
            <p className="mt-1 text-center text-sm text-slate-400">Admin and Teacher accounts only</p>

            {error && (
              <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-center text-sm text-red-300">{error}</p>
            )}

            <label className="mt-5 block text-sm text-slate-300">Email Address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
              className="mt-1.5 w-full rounded-lg border border-teal-400/30 bg-[#0B1220] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-[#2dd4bf]" />

            <label className="mt-4 block text-sm text-slate-300">Password</label>
            <div className="relative mt-1.5">
              <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password"
                className="w-full rounded-lg border border-teal-400/30 bg-[#0B1220] px-3 py-2.5 pr-11 text-sm text-white outline-none placeholder:text-slate-500 focus:border-[#2dd4bf]" />
              <button type="button" onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-lg leading-none text-slate-400 hover:text-white">
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>

            <div className="mt-3 text-right">
              <Link href="/forgot-password" className="text-xs font-semibold text-[#2dd4bf]">Forgot Password?</Link>
            </div>

            <button type="submit" disabled={loading} className="mt-4 w-full rounded-lg bg-[#2dd4bf] py-2.5 text-sm font-black text-[#0B1220] disabled:opacity-50">
              {loading ? "Signing in..." : "Sign In →"}
            </button>

            <p className="mt-4 text-center text-xs text-slate-400">
              Are you a student? <Link href="/login" className="font-bold text-[#2dd4bf]">Go to student login →</Link>
            </p>
            <p className="mt-2 text-center text-xs text-slate-500"><Link href="/">← Back to Home</Link></p>
          </form>
        </div>

        <div className="border-t border-teal-400/20 bg-[#10263A] px-6 py-4">
          <p className="mb-2 text- font-bold uppercase tracking-widest text-teal-300">Portal Features</p>
          <div className="flex flex-wrap gap-2">
            {features.map((f) => (
              <span key={f} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text- text-slate-300">✓ {f}</span>
            ))}
          </div>
          <p className="mt-3 text-center text- text-slate-500">Authorized staff access only</p>
        </div>
      </div>
    </main>
  );
}