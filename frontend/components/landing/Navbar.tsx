"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { siteConfig, navLinks } from "@/lib/siteConfig";
import AuthButton from "@/components/landing/AuthButton";
import { useLang } from "@/lib/language-context";

export default function Navbar() {
  const { lang, setLang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);
  const [open, setOpen] = useState(false);
  const [openMobile, setOpenMobile] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const categories = [
    { label: L("এসএসসি (৯-১০)", "SSC (9-10)"), href: "/tutorials/class-9-10" },
    { label: L("এইচএসসি (১১-১২)", "HSC (11-12)"), href: "/tutorials/hsc-11-12" },
    { label: L("ইংরেজি", "English"), href: "/tutorials/english" },
    { label: L("ভর্তি", "Admission"), href: "/tutorials/admission" },
    { label: L("নার্সিং", "Nursing"), href: "/tutorials/nursing" },
    { label: L("প্রাইমারি শিক্ষক", "Primary Teacher"), href: "/tutorials/primary-teacher" },
    { label: L("বিসিএস", "BCS"), href: "/tutorials/bcs" },
    { label: L("ব্যাংক জব", "Bank Job"), href: "/tutorials/bank-job" },
    { label: L("নিয়োগ", "Niyogon"), href: "/tutorials/niyogon" },
    { label: L("সব চাকরির প্রস্তুতি", "All Job Preparation"), href: "/tutorials/all-job-prep" },
    { label: L("মেরিন ইঞ্জিনিয়ারিং", "Marine Engineering"), href: "/tutorials/marine-engineering" },
    { label: L("AI ও সফটওয়্যার ডেভেলপমেন্ট", "AI & Software Development"), href: "/tutorials/ai-software-development" },
    { label: L("অন্যান্য / সাধারণ", "Other / General"), href: "/tutorials/other-general" },
  ];

  const subMenus: Record<string, { label: string; href: string }[]> = {
    Features: categories,
    Courses: categories,
    Tutorials: categories,
    "Online Exams": categories,
    Books: [
      { label: L("PDF বই", "PDF Books"), href: "/books" },
      { label: L("হার্ডকপি বই", "Physical Books"), href: "/books" },
      { label: L("আমার বই", "My Books"), href: "/student/dashboard" },
    ],
  };

  const navLabel = (label: string) => {
    const map: Record<string, string> = {
      Home: L("হোম", "Home"),
      Features: L("ফিচার", "Features"),
      Courses: L("কোর্স", "Courses"),
      Tutorials: L("কোর্স", "Tutorials"),
      "Online Exams": L("অনলাইন পরীক্ষা", "Online Exams"),
      Exams: L("পরীক্ষা", "Exams"),
      Books: L("বই", "Books"),
      "Our Students": L("আমাদের শিক্ষার্থী", "Our Students"),
      FAQ: L("জিজ্ঞাসা", "FAQ"),
      About: L("আমাদের সম্পর্কে", "About"),
      Contact: L("যোগাযোগ", "Contact"),
      Pricing: L("মূল্য", "Pricing"),
      Notices: L("নোটিশ", "Notices"),
      Results: L("ফলাফল", "Results"),
      Demo: L("ডেমো", "Demo"),
    };
    return map[label] || label;
  };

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

  let allLinks = [...renamedLinks];
  if (!allLinks.some((l) => l.label === "Our Students")) {
    const faqIdx = allLinks.findIndex((l) => l.label === "FAQ");
    const newLink = { label: "Our Students", href: "/our-students" };
    if (faqIdx !== -1) allLinks.splice(faqIdx, 0, newLink);
    else allLinks.push(newLink);
  }
  if (!allLinks.some((l) => l.label === "Books")) {
    allLinks = [...allLinks, { label: "Books", href: "/books" }];
  }

  const langLabel = lang === "en" ? "বা" : "EN";
  const cartLabel = L("কার্ট", "Cart");
  const menuLabel = L("মেনু", "Menu");

  return (
    <header className="tn-nav" style={{ background: scrolled ? "rgba(11,18,32,0.97)" : "#0B1220", boxShadow: scrolled ? "0 2px 20px rgba(0,0,0,0.4)" : "none", overflow: "visible" }}>
      <nav className="tn-nav-inner" style={{ maxWidth: 1440, margin: "0 auto", padding: "0 12px", height: 64, display: "flex", alignItems: "center", gap: 8, flexWrap: "nowrap", boxSizing: "border-box", width: "100%" }}>
        <Link href="/" className="tn-logo" style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 1, minWidth: 0, textDecoration: "none", marginRight: 0, paddingRight: 0, borderRight: "none" }}>
          <div className="tn-logo-mark" style={{ flexShrink: 0, width: 34, height: 34, borderRadius: 10, background: "#2dd4bf", color: "#0B1220", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 18 }}>M</div>
          <div className="tn-logo-text" style={{ lineHeight: 1.15, minWidth: 0 }}>
            <span style={{ fontSize: 12, fontWeight: 800, whiteSpace: "nowrap", display: "block", color: "#7DD3C0", overflow: "hidden", textOverflow: "ellipsis" }}>Mr Exam Mentor Mainul</span>
            <small style={{ fontSize: 10, color: "#94a3b8", whiteSpace: "nowrap" }}>{L("পরীক্ষা - বই - লাইভ ক্লাস", "Exam - Books - Live Class")}</small>
          </div>
        </Link>

        <ul className="desktop-nav tn-nav-links" style={{ display: "flex", alignItems: "center", gap: 0, margin: "0 0 0 auto", padding: 0, listStyle: "none", flexShrink: 1 }}>
          {allLinks.map((l) => {
            const sub = subMenus[l.label];
            if (!sub) return <li key={l.label} style={{ flexShrink: 0 }}><Link href={l.href} style={{ padding: "8px 7px", fontSize: 13, color: "#fff", textDecoration: "none", whiteSpace: "nowrap" }}>{navLabel(l.label)}</Link></li>;
            return (
              <li key={l.label} className="tn-has-sub" style={{ flexShrink: 0 }}>
                <Link href={l.href} style={{ padding: "8px 7px", fontSize: 13, color: "#fff", textDecoration: "none", whiteSpace: "nowrap" }}>{navLabel(l.label)} <span className="tn-arrow">v</span></Link>
                <div className="tn-dropdown">{sub.map((s) => <Link key={s.label} href={s.href}>{s.label}</Link>)}</div>
              </li>
            );
          })}
        </ul>

        <div className="desktop-nav tn-nav-actions" style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <button type="button" onClick={() => setLang(lang === "en" ? "bn" : "en")} className="tn-btn tn-btn-ghost tn-btn-sm" style={{ minWidth: 40, padding: "0 10px", whiteSpace: "nowrap" }}>{langLabel}</button>
          <Link href="/cart" className="tn-btn tn-btn-ghost tn-btn-sm tn-cart-btn" style={{ padding: "0 10px", whiteSpace: "nowrap" }}>{cartLabel} {cartCount > 0 && <span className="tn-cart-badge">{cartCount}</span>}</Link>
          <AuthButton className="tn-btn tn-btn-primary tn-btn-sm" />
        </div>

        <div className="mobile-only" style={{ display: "flex", gap: 4, alignItems: "center", marginLeft: 10, flexShrink: 0 }}>
          <button type="button" onClick={() => setLang(lang === "en" ? "bn" : "en")} className="tn-btn tn-btn-ghost tn-btn-sm" style={{ height: 32, padding: "0 7px", minWidth: 34, fontSize: 12, flexShrink: 0 }}>{langLabel}</button>
          <Link href="/cart" aria-label={cartLabel} className="tn-btn tn-btn-ghost tn-btn-sm" style={{ height: 32, padding: "0 8px", fontSize: 14, position: "relative", flexShrink: 0, whiteSpace: "nowrap" }}>🛒{cartCount > 0 && <span className="tn-cart-badge">{cartCount}</span>}</Link>
          <button onClick={() => setOpen(!open)} className="tn-hamburger" aria-label="Toggle menu" style={{ height: 32, padding: "0 8px", fontSize: 12, flexShrink: 0, whiteSpace: "nowrap", color: "#fff" }}>{open ? "X" : menuLabel}</button>
        </div>
      </nav>

      {open && (
        <div className="tn-mobile-menu">
          <ul>
            {allLinks.map((l) => {
              const sub = subMenus[l.label];
              if (!sub) return <li key={l.label}><Link href={l.href} onClick={() => setOpen(false)}>{navLabel(l.label)}</Link></li>;
              const isOpen = openMobile === l.label;
              return (
                <li key={l.label}>
                  <button type="button" onClick={() => setOpenMobile(isOpen ? "" : l.label)} style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "transparent", border: 0, fontSize: 15, fontWeight: 600, cursor: "pointer", textAlign: "left", color: "#fff" }}>
                    {navLabel(l.label)}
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
            <Link href="/cart" onClick={() => setOpen(false)} className="tn-btn tn-btn-ghost" style={{ flex: 1, textAlign: "center" }}>{cartLabel} {cartCount > 0 && `(${cartCount})`}</Link>
            <AuthButton className="tn-btn tn-btn-primary" />
          </div>
        </div>
      )}
    </header>
  );
}