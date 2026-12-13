"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { siteConfig, navLinks } from "@/lib/siteConfig";
import AuthButton from "@/components/landing/AuthButton";
import { useLang } from "@/lib/language-context";

const categories = [
  { label: "Class 9-10", href: "/tutorials/class-9-10" },
  { label: "HSC 11-12", href: "/tutorials/hsc-11-12" },
  { label: "English", href: "/tutorials/english" },
  { label: "Admission", href: "/tutorials/admission" },
  { label: "Nursing", href: "/tutorials/nursing" },
  { label: "Primary Teacher", href: "/tutorials/primary-teacher" },
  { label: "BCS", href: "/tutorials/bcs" },
  { label: "Bank Job", href: "/tutorials/bank-job" },
  { label: "Niyogon", href: "/tutorials/niyogon" },
  { label: "All Job Prep", href: "/tutorials/all-job-prep" },
  { label: "Marine Engineering", href: "/tutorials/marine-engineering" },
];

const subMenus: Record<string, { label: string; href: string }[]> = {
  Features: categories,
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
        setCartCount(Array.isArray(items) ? items.length : 0);
      } catch { setCartCount(0); }
    }
    loadCart();
    window.addEventListener("storage", loadCart);
    window.addEventListener("cart-updated", loadCart);
    return () => {
      window.removeEventListener("storage", loadCart);
      window.removeEventListener("cart-updated", loadCart);
    };
  }, []);

  const allLinks = navLinks.some((l) => l.label === "Books") ? navLinks : [...navLinks, { label: "Books", href: "/books" }];

  return (
    <header className="tn-nav" style={{ background: scrolled ? "rgba(255,255,255,0.97)" : "#fff", boxShadow: scrolled ? "0 2px 20px rgba(0,0,0,0.08)" : "none" }}>
      <nav className="tn-nav-inner">
        <Link href="/" className="tn-logo" style={{ marginRight: 8, flex: "1 1 auto", minWidth: 0, overflow: "hidden" }}>
          <div className="tn-logo-mark" style={{ flexShrink: 0 }}>M</div>
          <div className="tn-logo-text" style={{ minWidth: 0 }}>
            <span style={{ fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>Mr Exam Mentor Mainul</span>
            <small style={{ display: "block" }}>Exam - Books - Live Class</small>
          </div>
        </Link>

        <ul className="desktop-nav tn-nav-links">
          {allLinks.map((l) => {
            const sub = subMenus[l.label];
            if (!sub) return <li key={l.label}><Link href={l.href}>{l.label}</Link></li>;
            return (
              <li key={l.label} className="tn-has-sub">
                <Link href={l.href}>{l.label} <span className="tn-arrow">v</span></Link>
                <div className="tn-dropdown">{sub.map((s) => <Link key={s.label} href={s.href}>{s.label}</Link>)}</div>
              </li>
            );
          })}
        </ul>

        <div className="desktop-nav tn-nav-actions">
          <button type="button" onClick={() => setLang(lang === "en" ? "bn" : "en")} className="tn-btn tn-btn-ghost tn-btn-sm" style={{ minWidth: 52 }}>{t.langBtn}</button>
          <Link href="/cart" className="tn-btn tn-btn-ghost tn-btn-sm tn-cart-btn">Cart {cartCount > 0 && <span className="tn-cart-badge">{cartCount}</span>}</Link>
          <AuthButton className="tn-btn tn-btn-primary tn-btn-sm" />
        </div>

        <div className="mobile-only" style={{ display: "flex", gap: 4, alignItems: "center", marginLeft: "auto", flexShrink: 0 }}>
          <button type="button" onClick={() => setLang(lang === "en" ? "bn" : "en")} className="tn-btn tn-btn-ghost tn-btn-sm" style={{ height: 32, padding: "0 8px", minWidth: 36, fontSize: 12, flexShrink: 0 }}>{t.langBtn}</button>
          <Link href="/cart" className="tn-btn tn-btn-ghost tn-btn-sm" style={{ height: 32, padding: "0 8px", fontSize: 12, position: "relative", flexShrink: 0, whiteSpace: "nowrap" }}>{t.cart} {cartCount > 0 && <span className="tn-cart-badge">{cartCount}</span>}</Link>
          <button onClick={() => setOpen(!open)} className="tn-hamburger" aria-label="Toggle menu" style={{ height: 32, padding: "0 8px", fontSize: 12, flexShrink: 0, whiteSpace: "nowrap" }}>{open ? "X" : t.menu}</button>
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
                  <button type="button" onClick={() => setOpenMobile(isOpen ? "" : l.label)} style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "transparent", border: 0, fontSize: 15, fontWeight: 600, cursor: "pointer", textAlign: "left" }}>
                    {l.label}
                    <span style={{ display: "inline-block", transition: "transform .2s", transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}>v</span>
                  </button>
                  {isOpen && (
                    <div style={{ paddingLeft: 16, paddingBottom: 8, display: "flex", flexDirection: "column" }}>
                      {sub.map((s) => <Link key={s.label} href={s.href} onClick={() => setOpen(false)} style={{ padding: "9px 16px", fontSize: 14 }}>{s.label}</Link>)}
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