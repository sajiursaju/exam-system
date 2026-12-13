import Link from "next/link";
import { useState } from "react";
import { categories } from "@/lib/tutorialData";

export default function Footer() {
  const academic = categories.filter((c) => c.group === "academic");
  const job = categories.filter((c) => c.group === "job");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState("");

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) { setSent("Please write your name and message."); return; }
    setSent("Sending...");
    try {
      // 1. Save to your Email Box (Admin)
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, message }),
      });
      // 2. Also open your Gmail
      const subject = encodeURIComponent(`New Message from ${name} - Mentor Mainul Website`);
      const body = encodeURIComponent(`Name: ${name}\nPhone: ${phone || "Not given"}\n\nMessage:\n${message}`);
      window.location.href = `mailto:mainulhmoni11@gmail.com?subject=${subject}&body=${body}`;
      setSent("Sent! Check your Email Box in Admin to reply.");
    } catch {
      // If backend off, still send via email
      const subject = encodeURIComponent(`New Message from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nPhone: ${phone}\n\n${message}`);
      window.location.href = `mailto:mainulhmoni11@gmail.com?subject=${subject}&body=${body}`;
      setSent("Sent via Email! Check Gmail to reply.");
    }
    setName(""); setPhone(""); setMessage("");
  }

  return (
    <>
      <style>{`
        .mm-link { color: #94a3b8; text-decoration: none; font-size: 14px; line-height: 1.5; transition: all .2s ease; display: inline-flex; align-items: center; gap: 8px; }
        .mm-link:hover { color: #7DD3C0; transform: translateX(3px); }
        .mm-link:hover .mm-dot { background: #2dd4bf; transform: scale(1.4); }
        .mm-dot { width: 5px; height: 5px; border-radius: 50%; background: #475569; flex-shrink: 0; transition: all .2s ease; }
        .mm-social-circle { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; color: #fff; text-decoration: none; transition: all .2s ease; }
        .mm-social-circle:hover { transform: translateY(-3px) scale(1.05); }
        .mm-app-btn { transition: all .25s ease; }
        .mm-app-btn:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(45,212,191,.25) !important; border-color: #2dd4bf !important; }
        @keyframes mm-ping { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(1.6); } }
        .mm-ping { animation: mm-ping 1.6s ease-in-out infinite; }
        .mm-contact-chip { display: inline-flex; align-items: center; gap: 10px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.10); border-radius: 12px; padding: 10px 12px; width: 100%; transition: all .2s ease; box-sizing: border-box; }
        .mm-contact-icon { width: 32px; height: 32px; border-radius: 9px; background: #2dd4bf; color: #0B1220; display: flex; align-items: center; justify-content: center; font-size: 15px; flex-shrink: 0; font-weight: 800; }
        .mm-input { width: 100%; background: rgba(11,18,32,.45); border: 1px solid rgba(255,255,255,.15); border-radius: 12px; padding: 12px 14px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box; font-family: inherit; }
        .mm-input:focus { border-color: #2dd4bf; box-shadow: 0 0 0 3px rgba(45,212,191,.20); }
        .mm-input::placeholder { color: #94a3b8; }
        .mm-last-grid { display: grid; grid-template-columns: 1fr 1.1fr; gap: 28px; }
        .mm-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .mm-top-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 36px; }
        @media (max-width: 768px) { .mm-last-grid { grid-template-columns: 1fr !important; gap: 24px !important; } .mm-form-row { grid-template-columns: 1fr !important; } .mm-top-grid { grid-template-columns: 1fr 1fr !important; gap: 24px !important; } }
        @media (max-width: 480px) { .mm-top-grid { grid-template-columns: 1fr !important; } }
      `}</style>

      <section style={{ background: "#0B1220", padding: "48px 24px 0" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: 32, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, flexWrap: "wrap", position: "relative", overflow: "hidden", background: "#10263A", borderRadius: 16, border: "1px solid rgba(45,212,191,.25)" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 260 }}>
            <span style={{ display: "inline-flex", alignItems: "center", background: "rgba(45,212,191,.10)", border: "1px solid rgba(45,212,191,.30)", color: "#7DD3C0", fontSize: 12, fontWeight: 700, padding: "6px 12px", borderRadius: 999, marginBottom: 12 }}>
              <span className="mm-ping" style={{ display: "inline-block", width: 7, height: 7, borderRadius: "50%", background: "#2dd4bf", marginRight: 6 }} /> Coming Soon
            </span>
            <h3 style={{ fontSize: 28, lineHeight: 1.15, margin: "0 0 8px", color: "#fff" }}>Mentor Mainul, now in your pocket.</h3>
            <p style={{ fontSize: 15, color: "#94a3b8", margin: 0, maxWidth: 520, lineHeight: 1.6 }}>Practice exams, watch tutorials and track results — right from your phone. iOS will follow after Android.</p>
          </div>
          <Link href="/android-coming-soon" className="mm-app-btn" style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 14, background: "#0B1220", border: "1px solid rgba(45,212,191,.30)", borderRadius: 12, padding: "14px 22px 14px 14px", textDecoration: "none" }}>
  <span style={{ width: 48, height: 48, background: "#2dd4bf", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>🤖</span>
  <span style={{ textAlign: "left" }}>
    <span style={{ display: "block", fontSize: 11, color: "#94a3b8", fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase" }}>Download on</span>
    <span style={{ display: "block", fontSize: 20, fontWeight: 800, color: "#fff", lineHeight: 1.1 }}>Google Play</span>
    <span style={{ display: "block", fontSize: 11, color: "#7DD3C0", fontWeight: 600, marginTop: 3 }}>Android App — Coming Soon</span>
  </span>
</Link>
        </div>
      </section>

      <footer style={{ background: "#0B1220", padding: "48px 24px 24px", color: "#fff" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="mm-top-grid" style={{ paddingBottom: 36 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ width: 42, height: 42, background: "#2dd4bf", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span style={{ fontSize: 22, fontFamily: "Georgia, serif", fontWeight: 900, color: "#0B1220" }}>M</span>
                </div>
                <span style={{ fontSize: 20, fontWeight: 700, color: "#fff", fontFamily: "Georgia, serif" }}>Mentor Mainul</span>
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: "#94a3b8", margin: 0, maxWidth: 300 }}>Bangladesh&apos;s trusted online exam preparation platform for BCS, bank jobs, SSC, HSC, and more.</p>
            </div>
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 18, letterSpacing: ".08em", textTransform: "uppercase" }}>Quick Links</h4>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 11 }}>
                {[{ label: "Features", href: "/features" },{ label: "Online Exams", href: "/online-exams" },{ label: "Tutorials", href: "/tutorials" },{ label: "Pricing", href: "/pricing" },{ label: "Career Opportunities", href: "/career" },{ label: "Management Team", href: "/management-team" },{ label: "FAQ", href: "/faq" }].map((l) => (
                  <li key={l.label}><Link href={l.href} className="mm-link"><span className="mm-dot" />{l.label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 18, letterSpacing: ".08em", textTransform: "uppercase" }}><Link href="/tutorials" style={{ color: "#fff", textDecoration: "none" }}>Academic</Link></h4>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 11 }}>
                {academic.map((c) => (<li key={c.slug}><Link href={`/tutorials/${c.slug}`} className="mm-link"><span className="mm-dot" />{c.icon} {c.name}</Link></li>))}
              </ul>
            </div>
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 18, letterSpacing: ".08em", textTransform: "uppercase" }}><Link href="/tutorials" style={{ color: "#fff", textDecoration: "none" }}>Job Preparation</Link></h4>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 11 }}>
                {job.map((c) => (<li key={c.slug}><Link href={`/tutorials/${c.slug}`} className="mm-link"><span className="mm-dot" />{c.icon} {c.name}</Link></li>))}
              </ul>
            </div>
          </div>

          <div style={{ background: "linear-gradient(180deg,#0B1220 0%,#122A44 30%,#16324A 100%)", border: "none", borderRadius: 0, padding: "32px 0 0", position: "relative", overflow: "hidden" }}>
            

            <div className="mm-last-grid" style={{ position: "relative", padding: "0 12px" }}>
              <div style={{ minWidth: 0 }}>
                <h4 style={{ fontSize: 13, fontWeight: 800, margin: "0 0 14px", letterSpacing: ".10em", textTransform: "uppercase", color: "#7DD3C0" }}>Get In Touch</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <a href="tel:+8801755488844" className="mm-contact-chip" style={{ textDecoration: "none" }}><span className="mm-contact-icon">📞</span><span><span style={{ display: "block", fontSize: 11, color: "#94a3b8" }}>Call Us</span><span style={{ display: "block", fontSize: 14, color: "#fff", fontWeight: 700 }}>01755-488844</span></span></a>
                  <a href="mailto:mainulhmoni11@gmail.com" className="mm-contact-chip" style={{ textDecoration: "none" }}><span className="mm-contact-icon">✉</span><span style={{ minWidth: 0 }}><span style={{ display: "block", fontSize: 11, color: "#94a3b8" }}>Email Us</span><span style={{ display: "block", fontSize: 13, color: "#fff", fontWeight: 700, wordBreak: "break-all" }}>mainulhmoni11@gmail.com</span></span></a>
                  <div className="mm-contact-chip"><span className="mm-contact-icon">📍</span><span><span style={{ display: "block", fontSize: 11, color: "#94a3b8" }}>Location</span><span style={{ display: "block", fontSize: 14, color: "#fff", fontWeight: 700 }}>Dinajpur, Bangladesh</span></span></div>
                </div>
                <h4 style={{ fontSize: 13, fontWeight: 800, margin: "20px 0 12px", letterSpacing: ".10em", textTransform: "uppercase", color: "#7DD3C0" }}>Follow Me</h4>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <a href="https://www.facebook.com/mainulhmoni11" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="mm-social-circle" style={{ background: "#1877F2" }}>f</a>
                  <a href="https://www.facebook.com/mainulhmoni11" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="mm-social-circle" style={{ background: "linear-gradient(45deg,#f09433,#dc2743,#cc2366,#bc1888)" }}>◎</a>
                  <a href="tel:+8801755488844" aria-label="Call" className="mm-social-circle" style={{ background: "#25D366" }}>✆</a>
                  <a href="mailto:mainulhmoni11@gmail.com" aria-label="Email" className="mm-social-circle" style={{ background: "#fff", color: "#000" }}>✉</a>
                  <a href="https://sajiur.vercel.app" target="_blank" rel="noopener noreferrer" aria-label="Website" className="mm-social-circle" style={{ background: "#7c3aed" }}>🌐</a>
                </div>
                <p style={{ fontSize: 12, color: "#CBD5E1", margin: "12px 0 0" }}>Facebook • Instagram • WhatsApp • Email • Website</p>
              </div>

              <div style={{ minWidth: 0 }}>
                <h4 style={{ fontSize: 13, fontWeight: 800, margin: "0 0 6px", letterSpacing: ".10em", textTransform: "uppercase", color: "#7DD3C0" }}>Send Message</h4>
                <p style={{ fontSize: 13, color: "#CBD5E1", margin: "0 0 14px" }}>Have a question? Write here - I will reply by Email.</p>
                <form onSubmit={handleSend} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div className="mm-form-row">
                    <input className="mm-input" placeholder="Your Name *" value={name} onChange={(e) => setName(e.target.value)} required />
                    <input className="mm-input" placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                  <textarea className="mm-input" placeholder="Your Message *" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} required style={{ resize: "vertical" }} />
                  <button type="submit" style={{ background: "#2dd4bf", color: "#0B1220", border: 0, borderRadius: 999, padding: "13px", fontSize: 14, fontWeight: 900, cursor: "pointer", width: "100%" }}>Send Message → Email</button>
                  {sent && <p style={{ fontSize: 13, color: "#7DD3C0", fontWeight: 700, margin: 0, textAlign: "center" }}>{sent}</p>}
                  <p style={{ fontSize: 11, color: "#94a3b8", margin: 0, textAlign: "center" }}>Sends to: mainulhmoni11@gmail.com • Saved in Admin Email Box too.</p>
                </form>
              </div>
            </div>

            <div style={{ position: "relative", marginTop: 24, padding: "16px 12px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, flexWrap: "wrap", textAlign: "center", fontSize: 13, color: "#E2E8F0" }}>
              <span>© {new Date().getFullYear()} Mr Exam Mentor Mainul. All rights reserved.</span><span style={{ color: "#2dd4bf" }}>•</span><span>Made with passion in Bangladesh</span><span style={{ color: "#2dd4bf" }}>•</span>
              <span>Developed by <a href="https://sajiur.vercel.app" target="_blank" rel="noopener noreferrer" style={{ color: "#fff", fontWeight: 800, textDecoration: "underline", textDecorationColor: "#2dd4bf", textUnderlineOffset: 3 }}>Sajiur Rahman</a></span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}