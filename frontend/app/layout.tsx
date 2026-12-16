import "./globals.css";
import { LanguageProvider } from "@/lib/language-context";
import LayoutShell from "@/components/landing/LayoutShell";
import FirstLoadSplash from "@/components/FirstLoadSplash";
import TopLoader from "@/components/TopLoader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mr Exam Mentor Mainul - Exam, Books, Live Class",
  description: "BCS, HSC, SSC, Admission, Nursing, Job Preparation - Exam, Books, Live Class",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          background: "#0B1220", // ✅ Your fixed color, not var(--paper)
          color: "#fff",
          fontFamily: "'Hind Siliguri', system-ui, sans-serif",
          margin: 0,
          padding: 0,
        }}
      >
        <FirstLoadSplash />
        <TopLoader />
        <LanguageProvider>
          <LayoutShell>{children}</LayoutShell>
        </LanguageProvider>
      </body>
    </html>
  );
}