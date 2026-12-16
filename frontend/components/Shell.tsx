"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { Loading } from "@/components/ui";

const UserContext = createContext<User | null>(null);

export function useUser(): User {
  const user = useContext(UserContext);
  if (!user) throw new Error("useUser must be used inside <Shell>");
  return user;
}

type PermissionKey =
  | "DASHBOARD_VIEW" | "EXAMS_VIEW" | "EXAMS_CREATE" | "EXAMS_EDIT" | "EXAMS_DELETE"
  | "QUESTIONS_MANAGE" | "STUDENTS_VIEW" | "LIVE_CLASSES_VIEW" | "LIVE_CLASSES_MANAGE"
  | "MATERIALS_VIEW" | "MATERIALS_MANAGE" | "NOTICES_VIEW" | "NOTICES_MANAGE"
  | "PAYMENTS_VIEW" | "PAYMENTS_MANAGE" | "SETTINGS_VIEW"
  | "BOOKS_VIEW" | "BOOKS_MANAGE" | "BOOK_ORDERS_VIEW";

type PermissionResponse = { permissions: PermissionKey[]; isAdmin: boolean };
type NavItem = { label: string; href: string; icon: string };

function adminNav(): NavItem[] {
  return [
    { label: "Dashboard", href: "/admin/dashboard", icon: "🏠" },
    { label: "Exams", href: "/admin/exams", icon: "📝" },
    { label: "Results", href: "/admin/results", icon: "🏆" },
    { label: "Students", href: "/admin/students", icon: "🎓" },
    { label: "Teachers", href: "/admin/teachers", icon: "🏫" },
    { label: "Live Class", href: "/admin/live-class", icon: "🎥" },
    { label: "Study Materials", href: "/admin/materials", icon: "📚" },
    { label: "Books", href: "/admin/books", icon: "📖" },
    { label: "Book Orders", href: "/admin/book-orders", icon: "🧾" },
    { label: "Notice Board", href: "/admin/notices", icon: "📢" },
    { label: "Revenue", href: "/admin/revenue", icon: "💰" },
    { label: "Payments", href: "/admin/payments", icon: "💳" },
    { label: "Settings", href: "/admin/settings", icon: "⚙" },
  ];
}
function teacherNav(permissions: PermissionKey[]): NavItem[] {
  const items: NavItem[] = [];
  const has = (p: PermissionKey) => permissions.includes(p);
  if (has("DASHBOARD_VIEW")) items.push({ label: "Dashboard", href: "/admin/dashboard", icon: "🏠" });
  if (has("EXAMS_VIEW")) items.push({ label: "Exams", href: "/admin/exams", icon: "📝" });
  if (has("EXAMS_CREATE")) items.push({ label: "New Exam", href: "/admin/exams/new", icon: "➕" });
  if (has("STUDENTS_VIEW")) items.push({ label: "Students", href: "/admin/students", icon: "🎓" });
  if (has("LIVE_CLASSES_VIEW")) items.push({ label: "Live Class", href: "/admin/live-class", icon: "🎥" });
  if (has("MATERIALS_VIEW")) items.push({ label: "Study Materials", href: "/admin/materials", icon: "📚" });
  if (has("BOOKS_VIEW")) items.push({ label: "Books", href: "/admin/books", icon: "📖" });
  if (has("BOOK_ORDERS_VIEW")) items.push({ label: "Book Orders", href: "/admin/book-orders", icon: "🧾" });
  if (has("NOTICES_VIEW")) items.push({ label: "Notice Board", href: "/admin/notices", icon: "📢" });
  if (has("PAYMENTS_VIEW")) items.push({ label: "Payments", href: "/admin/payments", icon: "💳" });
  if (has("SETTINGS_VIEW")) items.push({ label: "Settings", href: "/admin/settings", icon: "⚙" });
  return items;
}

function requiredPermissionForPath(pathname: string): PermissionKey | "ADMIN_ONLY" | "UNKNOWN" | null {
  if (pathname === "/admin/profile") return null;
  if (pathname === "/admin/dashboard") return "DASHBOARD_VIEW";
  if (pathname === "/admin/exams/new" || pathname.startsWith("/admin/exams/new/")) return "EXAMS_CREATE";
  if (pathname === "/admin/exams" || pathname.startsWith("/admin/exams/")) return "EXAMS_VIEW";
  if (pathname === "/admin/students" || pathname.startsWith("/admin/students/")) return "STUDENTS_VIEW";
  if (pathname === "/admin/teachers" || pathname.startsWith("/admin/teachers/")) return "ADMIN_ONLY";
  if (pathname === "/admin/live-class" || pathname.startsWith("/admin/live-class/")) return "LIVE_CLASSES_VIEW";
  if (pathname === "/admin/materials" || pathname.startsWith("/admin/materials/")) return "MATERIALS_VIEW";
  if (pathname === "/admin/books" || pathname.startsWith("/admin/books/")) return "BOOKS_VIEW";
  if (pathname === "/admin/book-orders" || pathname.startsWith("/admin/book-orders/")) return "BOOK_ORDERS_VIEW";
  if (pathname === "/admin/notices" || pathname.startsWith("/admin/notices/")) return "NOTICES_VIEW";
  if (pathname === "/admin/payments" || pathname.startsWith("/admin/payments/")) return "PAYMENTS_VIEW";
  if (pathname === "/admin/settings" || pathname.startsWith("/admin/settings/")) return "SETTINGS_VIEW";
  return "UNKNOWN";
}

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

function Avatar({ user, size = 32 }: { user: User; size?: number }) {
  const [imgError, setImgError] = useState(false);
  return user.avatarUrl && !imgError ? (
    <img src={user.avatarUrl} alt={user.name} onError={() => setImgError(true)} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover" }} />
  ) : (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "#2dd4bf", color: "#0B1220", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.4 + "px", fontWeight: 700, flexShrink: 0 }}>
      {getInitials(user.name)}
    </div>
  );
}

// ─── Student ─── DARK LIKE MAIN SITE
function StudentShell({ user, logout, children }: { user: User; logout: () => void; children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { label: "My Exams", href: "/student/dashboard" },
    { label: "My Results", href: "/student/dashboard#results" },
    { label: "📚 Books", href: "/books" },
    { label: "🛒 Cart", href: "/cart" },
    { label: "Materials", href: "/student/materials" },
    { label: "Profile", href: "/student/profile" },
  ];
  return (
    <div style={{ minHeight: "100vh", background: "#0B1220", color: "#fff" }}>
      <header style={{ background: "#0B1220", borderBottom: "1px solid rgba(125,211,192,.25)", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 20px", height: 60, display: "flex", alignItems: "center", gap: 24 }}>
          <Link href="/" style={{ textDecoration: "none", flexShrink: 0 }}>
            <span style={{ fontSize: 18, fontWeight: 800, color: "#fff", fontFamily: "Georgia,serif" }}>Mr Exam Mentor <span style={{ color: "#2dd4bf" }}>Mainul</span></span>
          </Link>
          <nav style={{ display: "flex", gap: 4, flex: 1 }} className="student-desktop-nav">
            {links.map(l => {
              const active = pathname === l.href.split("#")[0];
              return <Link key={l.href} href={l.href} style={{ padding: "6px 14px", fontSize: 14, fontWeight: active ? 700 : 400, color: active ? "#2dd4bf" : "#cbd5e1", textDecoration: "none", borderRadius: 999, background: active ? "rgba(45,212,191,.15)" : "transparent" }}>{l.label}</Link>;
            })}
          </nav>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <Link href="/student/profile" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "#fff" }}>
              <Avatar user={user} size={34} />
              <div className="student-desktop-nav" style={{ lineHeight: 1.2 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>{user.name}</div>
                {user.targetExam && <div style={{ fontSize: 11, color: "#94a3b8" }}>{user.targetExam}</div>}
              </div>
            </Link>
            <button onClick={logout} style={{ padding: "7px 14px", fontSize: 13, fontWeight: 700, background: "transparent", border: "1px solid #475569", color: "#fff", borderRadius: 999, cursor: "pointer" }}>Logout</button>
            <button onClick={() => setMenuOpen(!menuOpen)} className="student-mobile-menu-btn" style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#fff", display: "none" }}>{menuOpen ? "✕" : "☰"}</button>
          </div>
        </div>
        {menuOpen && (
          <div className="student-mobile-menu" style={{ borderTop: "1px solid rgba(125,211,192,.25)", background: "#0B1220", padding: "8px 20px 12px", display: "none", flexDirection: "column", gap: 2 }}>
            {links.map(l => <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} style={{ padding: "10px 12px", fontSize: 14, color: pathname === l.href.split("#")[0] ? "#2dd4bf" : "#fff", textDecoration: "none", borderRadius: 8, display: "block" }}>{l.label}</Link>)}
            <button onClick={logout} style={{ marginTop: 8, padding: "10px 12px", fontSize: 14, color: "#fda4af", background: "none", border: "none", cursor: "pointer", textAlign: "left", borderRadius: 6 }}>Logout</button>
          </div>
        )}
      </header>
      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 20px" }}>{children}</main>
      <style>{`@media (max-width: 768px){.student-desktop-nav{display:none!important}.student-mobile-menu-btn{display:block!important}.student-mobile-menu{display:flex!important}}`}</style>
    </div>
  );
}

// ─── Staff / Admin ─── DARK HEADER TOO
function StaffShell({ user, logout, children, permissions }: { user: User; logout: () => void; children: React.ReactNode; permissions: PermissionKey[] }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navItems = user.role === "ADMIN" ? adminNav() : teacherNav(permissions);
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0B1220", color: "#fff" }}>
      <aside style={{ width: 240, flexShrink: 0, background: "#0B1220", color: "#fff", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", overflowY: "auto", borderRight: "1px solid rgba(125,211,192,.2)" }} className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div style={{ padding: "24px 20px 16px", borderBottom: "1px solid rgba(125,211,192,.2)" }}>
          <Link href="/admin/dashboard" style={{ textDecoration: "none" }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#fff", fontFamily: "Georgia,serif" }}>Mr Exam Mentor <span style={{ color: "#2dd4bf" }}>Mainul</span></div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{user.role === "ADMIN" ? "Admin Panel" : "Teacher Panel"}</div>
          </Link>
        </div>
        <nav style={{ flex: 1, padding: "12px 0" }}>
          {navItems.map(item => {
            const active = pathname === item.href || (item.href !== "/admin/dashboard" && item.href !== "/admin/exams" && pathname.startsWith(item.href + "/"));
            return (
              <Link key={item.href + item.label} href={item.href} onClick={() => setSidebarOpen(false)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", fontSize: 14, fontWeight: active ? 700 : 400, color: active ? "#fff" : "#cbd5e1", background: active ? "rgba(45,212,191,.15)" : "transparent", borderLeft: active ? "3px solid #2dd4bf" : "3px solid transparent", textDecoration: "none" }}>
                <span>{item.icon}</span><span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div style={{ padding: "16px 20px", borderTop: "1px solid rgba(125,211,192,.2)", display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar user={user} size={36} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#fff" }}>{user.name}</div>
            <div style={{ fontSize: 11, color: "#94a3b8", textTransform: "capitalize" }}>{user.role.toLowerCase()}</div>
          </div>
        </div>
      </aside>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header style={{ background: "#0B1220", borderBottom: "1px solid rgba(125,211,192,.25)", padding: "12px 24px", display: "flex", alignItems: "center", gap: 12, position: "sticky", top: 0, zIndex: 10 }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hamburger-btn" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, display: "none", color: "#fff" }}>☰</button>
          <span style={{ fontSize: 14, color: "#94a3b8" }}>Welcome back, <strong style={{ color: "#fff" }}>{user.name}</strong></span>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
            <Link href="/admin/profile" style={{ display: "flex", alignItems: "center", gap: 6, textDecoration: "none" }}>
              <Avatar user={user} size={28} /><span className="hide-mobile" style={{ fontSize: 13, color: "#fff", fontWeight: 500 }}>{user.name}</span>
            </Link>
            <button onClick={logout} className="btn btn-sm" style={{ color: "#fda4af" }}>🚪 Logout</button>
          </div>
        </header>
        <main style={{ flex: 1, padding: "28px 32px", overflowY: "auto" }}>{children}</main>
      </div>
      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 20, display: "none" }} className="mobile-overlay" />}
      <style>{`
        @media (max-width: 768px){
          .sidebar{position:fixed!important;left:-240px;top:0;height:100vh;z-index:30;transition:left .25s ease}
          .sidebar.sidebar-open{left:0!important}
          .hamburger-btn{display:block!important}
          .mobile-overlay{display:block!important}
          .hide-mobile{display:none}
          main{padding:16px!important}
        }
      `}</style>
    </div>
  );
}

// ─── Main Shell — LOGIC UNCHANGED ───
export default function Shell({ area, children }: { area: "staff" | "student"; children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<PermissionKey[]>([]);
  const [permissionsReady, setPermissionsReady] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let alive = true;
    async function loadSession() {
      try {
        const { user } = await api<{ user: User }>("/auth/me");
        if (!alive) return;
        const isStaff = user.role === "ADMIN" || user.role === "TEACHER";
        if (area === "staff" && !isStaff) { router.replace("/student/dashboard"); return; }
        if (area === "student" && isStaff) { router.replace("/admin/dashboard"); return; }
        if (area === "staff" && user.role === "TEACHER") {
          try {
            const result = await api<PermissionResponse>("/admin/people/my-permissions");
            if (!alive) return;
            setPermissions(result.permissions ?? []);
          } catch { if (!alive) return; setPermissions([]); }
        } else if (user.role === "ADMIN") { setPermissions([]); }
        if (!alive) return;
        setUser(user);
        setPermissionsReady(true);
      } catch {
        if (alive) router.replace(area === "staff" ? "/admin-login" : "/login");
      }
    }
    loadSession();
    return () => { alive = false; };
  }, [area, router]);

  useEffect(() => {
    if (!user || area !== "staff" || user.role !== "TEACHER" || !permissionsReady) return;
    const required = requiredPermissionForPath(pathname);
    if (required === null) return;
    const allowed = required !== "ADMIN_ONLY" && required !== "UNKNOWN" && permissions.includes(required);
    if (!allowed) {
      const firstAllowedPage = teacherNav(permissions)[0]?.href;
      router.replace(firstAllowedPage || "/admin/profile");
    }
  }, [user, area, pathname, permissions, permissionsReady, router]);

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    const isStaff = user?.role === "ADMIN" || user?.role === "TEACHER";
    router.replace(isStaff ? "/admin-login" : "/login");
    router.refresh();
  }

  if (!user || (area === "staff" && !permissionsReady)) {
    return <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}><Loading /></div>;
  }

  const focusMode = pathname.startsWith("/student/attempt/");
  if (focusMode) {
    return <UserContext.Provider value={user}><main>{children}</main></UserContext.Provider>;
  }

  return (
    <UserContext.Provider value={user}>
      {area === "student" ? (
        <StudentShell user={user} logout={logout}>{children}</StudentShell>
      ) : (
        <StaffShell user={user} logout={logout} permissions={permissions}>{children}</StaffShell>
      )}
    </UserContext.Provider>
  );
}