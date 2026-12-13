import "./globals.css";
import { LanguageProvider } from "@/lib/language-context";
import LayoutShell from "@/components/landing/LayoutShell";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body style={{ background: "var(--paper)", color: "var(--ink)", fontFamily: "'Hind Siliguri', system-ui, sans-serif" }}>
        <LanguageProvider>
          <LayoutShell>{children}</LayoutShell>
        </LanguageProvider>
      </body>
    </html>
  );
}