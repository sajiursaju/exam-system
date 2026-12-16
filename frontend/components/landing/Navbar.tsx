"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { siteConfig, navLinks } from "@/lib/siteConfig";
import AuthButton from "@/components/landing/AuthButton";
import { useLang } from "@/lib/language-context";

const categories = [
  { label: "SSC (9-10)", href: "/tutorials/class-9-10" },
  { label: "HSC (11-12)", href: "/tutorials/hsc-11-12" },
  { label: "English", href: "/tutorials/english" },
  { label: "Admission", href: "/tutorials/admission" },
  { label: "Nursing", href: "/tutorials/nursing" },
  { label: "Primary Teacher", href: "/tutorials/primary-teacher" },
  { label: "BCS", href: "/tutorials/bcs" },
  { label: "Bank Job", href: "/tutorials/bank-job" },
  { label: "Niyogon", href: "/tutorials/niyogon" },
  { label: "All Job Preparation", href: "/tutorials/all-job-prep" },
  { label: "Marine Engineering", href: "/tutorials/marine-engineering" },
  { label: "AI & Software Development", href: "/tutorials/ai-software-development" },
  { label: "Other / General", href: "/tutorials/other-general" },
];

const subMenus: Record<string, { label: string; href: string }[]> = {
  Features: categories,
  Courses: categories,
  Tutorials: categories,
  "Online Exams": categories,
  Books: [
    { label: "PDF Books", href: "/books" },
    { label: "Physical Books", href: "/books" },
    { label: "My Books", href: "/student/dashboard" },
  ],
};

export default function Navbar() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const [openMobile, setOpenMobile] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 10); }
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function loadCart() {
      try {
        const raw = localStorage.getItem("book-cart");
        const items = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(items)) { setCartCount(0); return; }
        const total = items.reduce((sum: number, it: any) => {
          const q = Number(it?.qty ?? it?.quantity ?? it?.count ?? 1);
          return sum + (isNaN(q) ? 1 : q);
        }, 0);
        setCartCount(total);
      } catch { setCartCount(0); }
    }
    loadCart();
    window.addEventListener("storage", loadCart);
    window.addEventListener("cart-updated", loadCart);
    window.addEventListener("focus", loadCart);
    return () => {
      window.removeEventListener("storage", loadCart);
      window.removeEventListener("cart-updated", loadCart);
      window.removeEventListener("focus", loadCart);
    };
  }, []);

  const renamedLinks = navLinks.map((l) =>
    l.label === "Tutorials" ? { ...l, label: "Courses" } : l
  );

  // FIX: Add Our Students + Books if missing from siteConfig
  let allLinks = [...renamedLinks];
  if (!allLinks.some((l) => l.label === "Our Students")) {
    // Insert Our Students after Pricing, before FAQ if FAQ exists
    const faqIdx = allLinks.findIndex((l) => l.label === "FAQ");
    const newLink = { label: "Our Students", href: "/our-students" };
    if (faqIdx !== -1) allLinks.splice(faqIdx, 0, newLink);
    else allLinks.push(newLink);
  }
  if (!allLinks.some((l) => l.label === "Books")) {
    allLinks = [...allLinks, { label: "Books", href: "/books" }];
  }

  return (
    <header className="tn-nav" style={{ background: scrolled ? "rgba(11,18,32,0.97)" : "#0B1220", boxShadow: scrolled ? "0 2px 20px rgba(0,0,0,0.4)" : "none" }}>
      <nav className="tn-nav-inner" style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px", height: 64, display: "flex", alignItems: "center", gap: 28 }}>
        <Link href="/" className="tn-logo" style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0, textDecoration: "none", marginRight: 4 }}>
          <div className="tn-logo-mark" style={{ flexShrink: 0, width: 38, height: 38, borderRadius: 10, background: "#2dd4bf", color: "#0B1220", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 20 }}>M</div>
          <div className="tn-logo-text" style={{ lineHeight: 1.2 }}>
            <span style={{ fontSize: 15, fontWeight: 800, whiteSpace: "nowrap", display: "block", color: "#7DD3C0" }}>Mr Exam Mentor Mainul</span>
            <small style={{ display: "block", fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap" }}>Exam - Books - Live Class</small>
          </div>
        </Link>

        <div style={{ flex: 1 }} />

        <ul className="desktop-nav tn-nav-links" style={{ display: "flex", alignItems: "center", gap: 4, margin: 0, padding: 0, listStyle: "none" }}>
          {allLinks.map((l) => {
            const sub = subMenus[l.label];
            if (!sub) return <li key={l.label}><Link href={l.href} style={{ padding: "8px 12px", fontSize: 14, color: "#fff", textDecoration: "none", whiteSpace: "nowrap" }}>{l.label}</Link></li>;
            return (
              <li key={l.label} className="tn-has-sub">
                <Link href={l.href} style={{ padding: "8px 12px", fontSize: 14, color: "#fff", textDecoration: "none", whiteSpace: "nowrap" }}>{l.label} <span className="tn-arrow">v</span></Link>
                <div className="tn-dropdown">{sub.map((s) => <Link key={s.label} href={s.href}>{s.label}</Link>)}</div>
              </li>
            );
          })}
        </ul>

        <div className="desktop-nav tn-nav-actions" style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <button type="button" onClick={() => setLang(lang === "en" ? "bn" : "en")} className="tn-btn tn-btn-ghost tn-btn-sm" style={{ minWidth: 52 }}>{t.langBtn}</button>
          <Link href="/cart" className="tn-btn tn-btn-ghost tn-btn-sm tn-cart-btn">Cart {cartCount > 0 && <span className="tn-cart-badge">{cartCount}</span>}</Link>
          <AuthButton className="tn-btn tn-btn-primary tn-btn-sm" />
        </div>

        <div className="mobile-only" style={{ display: "flex", gap: 4, alignItems: "center", marginLeft: "auto", flexShrink: 0 }}>
          <button type="button" onClick={() => setLang(lang === "en" ? "bn" : "en")} className="tn-btn tn-btn-ghost tn-btn-sm" style={{ height: 32, padding: "0 8px", minWidth: 36, fontSize: 12, flexShrink: 0 }}>{t.langBtn}</button>
          <Link href="/cart" className="tn-btn tn-btn-ghost tn-btn-sm" style={{ height: 32, padding: "0 8px", fontSize: 12, position: "relative", flexShrink: 0, whiteSpace: "nowrap" }}>{t.cart} {cartCount > 0 && <span className="tn-cart-badge">{cartCount}</span>}</Link>
          <button onClick={() => setOpen(!open)} className="tn-hamburger" aria-label="Toggle menu" style={{ height: 32, padding: "0 8px", fontSize: 12, flexShrink: 0, whiteSpace: "nowrap", color: "#fff" }}>{open ? "X" : t.menu}</button>
        </div>
      </nav>

      {open && (
        <div className="tn-mobile-menu">
          <ul>
            {allLinks.map((l) => {
              const sub = subMenus[l.label];
              if (!sub) return <li key={l.label}><Link href={l.href} onClick={() => setOpen(false)}>{l.label}</Link></li>;
              const isOpen = openMobile === l.label;
              return (
                <li key={l.label}>
                  <button type="button" onClick={() => setOpenMobile(isOpen ? "" : l.label)} style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "transparent", border: 0, fontSize: 15, fontWeight: 600, cursor: "pointer", textAlign: "left", color: "#fff" }}>
                    {l.label}
                    <span style={{ display: "inline-block", transition: "transform .2s", transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", color: "#7DD3C0" }}>v</span>
                  </button>
                  {isOpen && (
                    <div style={{ paddingLeft: 16, paddingBottom: 8, display: "flex", flexDirection: "column" }}>
                      {sub.map((s) => <Link key={s.label} href={s.href} onClick={() => setOpen(false)} style={{ padding: "9px 16px", fontSize: 14, color: "#cbd5e1" }}>{s.label}</Link>)}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="tn-mobile-actions" style={{ display: "flex", gap: 8, padding: 12 }}>
            <Link href="/cart" onClick={() => setOpen(false)} className="tn-btn tn-btn-ghost" style={{ flex: 1, textAlign: "center" }}>{t.cart} {cartCount > 0 && `(${cartCount})`}</Link>
            <AuthButton className="tn-btn tn-btn-primary" />
          </div>
        </div>
      )}
    </header>
  );
}