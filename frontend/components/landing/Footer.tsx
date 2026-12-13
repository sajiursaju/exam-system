import Link from "next/link";
import { categories } from "@/lib/tutorialData";

export default function Footer() {
  const academic = categories.filter((c) => c.group === "academic");
  const job = categories.filter((c) => c.group === "job");

  return (
    <>
      <style>{`
        .mm-link { color: #cbd5e1; text-decoration: none; font-size: 14px; line-height: 1.5; transition: all .2s ease; display: inline-flex; align-items: center; gap: 8px; }
        .mm-link:hover { color: #fff; transform: translateX(3px); }
        .mm-link:hover .mm-dot { background: var(--accent); transform: scale(1.4); }
        .mm-dot { width: 5px; height: 5px; border-radius: 50%; background: #475569; flex-shrink: 0; transition: all .2s ease; }
        .mm-social { transition: all .25s ease; }
        .mm-social:hover { background: var(--accent) !important; border-color: var(--accent) !important; transform: translateY(-3px); box-shadow: 0 10px 24px rgba(14,90,95,.35); }
        .mm-app-btn { transition: all .25s ease; }
        .mm-app-btn:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(14,90,95,.25) !important; border-color: var(--accent) !important; }
        .mm-credit:hover { color: #fff !important; text-decoration: underline !important; }
        @keyframes mm-ping { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(1.6); } }
        .mm-ping { animation: mm-ping 1.6s ease-in-out infinite; }
      `}</style>

      {/* ── ANDROID APP BANNER ── */}
      <section style={{ background: "var(--paper)", padding: "48px 24px 0" }}>
        <div className="panel" style={{ maxWidth: 1200, margin: "0 auto", padding: 32, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, flexWrap: "wrap", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -80, right: -40, width: 280, height: 280, background: "radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />
          <div style={{ position: "relative", flex: 1, minWidth: 260 }}>
            <span className="badge badge-info" style={{ marginBottom: 12 }}>
              <span className="mm-ping" style={{ display: "inline-block", width: 7, height: 7, borderRadius: "50%", background: "var(--accent)", marginRight: 6, verticalAlign: "middle" }} />
              Coming Soon
            </span>
            <h3 style={{ fontSize: 28, lineHeight: 1.15, margin: "0 0 8px", color: "var(--ink)" }}>Mentor Mainul, now in your pocket.</h3>
            <p style={{ fontSize: 15, color: "var(--muted)", margin: 0, maxWidth: 520, lineHeight: 1.6 }}>Practice exams, watch tutorials and track results — right from your phone. iOS will follow after Android.</p>
          </div>
          <Link href="/android-coming-soon" className="mm-app-btn" style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 14, background: "var(--ink)", border: "1px solid var(--ink)", borderRadius: 12, padding: "14px 22px 14px 14px", textDecoration: "none", boxShadow: "0 10px 30px rgba(16,24,40,.18)" }}>
            <span style={{ width: 48, height: 48, background: "var(--accent)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>🤖</span>
            <span style={{ textAlign: "left" }}>
              <span style={{ display: "block", fontSize: 11, color: "#9aa4b2", fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase" }}>Download on</span>
              <span style={{ display: "block", fontSize: 20, fontWeight: 800, color: "#fff", lineHeight: 1.1 }}> Google Play</span>
              <span style={{ display: "block", fontSize: 11, color: "#7ee2d6", fontWeight: 600, marginTop: 3 }}>Android App — Coming Soon</span>
            </span>
          </Link>
        </div>
      </section>

      {/* ── MAIN FOOTER ── */}
      <footer style={{ background: "var(--paper)", padding: "24px 24px 32px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", background: "var(--ink)", borderRadius: 20, overflow: "hidden", boxShadow: "0 24px 60px rgba(16,24,40,.18)" }}>
          <div style={{ padding: "48px 36px 36px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 36 }}>

            {/* BRAND */}
            <div style={{ minWidth: 240 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ width: 42, height: 42, background: "var(--accent)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px rgba(14,90,95,.4)" }}>
                  <span style={{ fontSize: 22, fontFamily: "Georgia, serif", fontWeight: 900, color: "#fff" }}>M</span>
                </div>
                <span style={{ fontSize: 20, fontWeight: 700, color: "#fff", fontFamily: "Georgia, serif" }}>Mentor Mainul</span>
              </div>
              <span className="badge" style={{ background: "rgba(255,255,255,.1)", color: "#a7e8e0", marginBottom: 14 }}>Online Exams • Tutorials • Job Prep</span>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: "#9aa4b2", margin: 0, maxWidth: 300 }}>Bangladesh&apos;s trusted online exam preparation platform for BCS, bank jobs, SSC, HSC, and more.</p>
              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                <a href="https://www.facebook.com/mainulhmoni11" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="mm-social" style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.14)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, textDecoration: "none" }}>📘</a>
                <a href="tel:+8801755488844" aria-label="Call" className="mm-social" style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.14)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, textDecoration: "none" }}>📞</a>
                <a href="https://sajiur.vercel.app" target="_blank" rel="noopener noreferrer" aria-label="Sajiur Portfolio" className="mm-social" style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.14)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, textDecoration: "none" }}>🌐</a>
              </div>
            </div>

            {/* QUICK LINKS */}
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 18, letterSpacing: ".08em", textTransform: "uppercase" }}>Quick Links</h4>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 11 }}>
                {[
                  { label: "Features", href: "/features" },
                  { label: "Online Exams", href: "/online-exams" },
                  { label: "Tutorials", href: "/tutorials" },
                  { label: "Pricing", href: "/pricing" },
                  { label: "Career Opportunities", href: "/career" },
                  { label: "Management Team", href: "/management-team" },
                  { label: "FAQ", href: "/faq" },
                ].map((l) => (
                  <li key={l.label}><Link href={l.href} className="mm-link"><span className="mm-dot" />{l.label}</Link></li>
                ))}
              </ul>
            </div>

            {/* ACADEMIC */}
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 18, letterSpacing: ".08em", textTransform: "uppercase" }}>
                <Link href="/tutorials" style={{ color: "#fff", textDecoration: "none" }}>Academic</Link>
              </h4>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 11 }}>
                {academic.map((c) => (
                  <li key={c.slug}><Link href={`/tutorials/${c.slug}`} className="mm-link"><span className="mm-dot" />{c.icon} {c.name}</Link></li>
                ))}
              </ul>
            </div>

            {/* JOB */}
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 18, letterSpacing: ".08em", textTransform: "uppercase" }}>
                <Link href="/tutorials" style={{ color: "#fff", textDecoration: "none" }}>Job Preparation</Link>
              </h4>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 11 }}>
                {job.map((c) => (
                  <li key={c.slug}><Link href={`/tutorials/${c.slug}`} className="mm-link"><span className="mm-dot" />{c.icon} {c.name}</Link></li>
                ))}
              </ul>
            </div>

            {/* CONTACT */}
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 18, letterSpacing: ".08em", textTransform: "uppercase" }}>Contact</h4>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
                <li><a href="https://www.facebook.com/mainulhmoni11" target="_blank" rel="noopener noreferrer" className="mm-link">📘 Facebook Profile</a></li>
                <li><a href="tel:+8801755488844" className="mm-link">📞 01755-488844</a></li>
                <li><span className="mm-link">📍 Dinajpur, Bangladesh</span></li>
                <li><a href="https://sajiur.vercel.app" target="_blank" rel="noopener noreferrer" className="mm-link" style={{ color: "#a7e8e0", fontWeight: 600 }}>🌐 sajiur.vercel.app</a></li>
              </ul>
            </div>
          </div>

          {/* Bottom */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,.1)", padding: "20px 36px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, fontSize: 13, color: "#94a3b8" }}>
            <span>© {new Date().getFullYear()} Mr Exam Mentor Mainul. All rights reserved.</span>
            <span>
              Developed with ❤ by{" "}
              <a href="https://sajiur.vercel.app" target="_blank" rel="noopener noreferrer" className="mm-credit" style={{ color: "#fff", fontWeight: 700, textDecoration: "none" }}>Sajiur Rahman</a>
              {" • "}
              <a href="https://sajiur.mystrikingly.com/" target="_blank" rel="noopener noreferrer" className="mm-credit" style={{ color: "#94a3b8", textDecoration: "none" }}>Strikingly</a>
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}