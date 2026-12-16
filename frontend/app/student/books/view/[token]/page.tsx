"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";


export default function SecureBookViewer() {
  const { token } = useParams();
  const router = useRouter();
  const [lang, setLang] = useState<"en" | "bn">("en");
  useEffect(() => {
    const saved = localStorage.getItem("lang") || localStorage.getItem("language");
    if (saved === "bn") setLang("bn");
  }, []);

  const [pdfUrl, setPdfUrl] = useState("");
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("loading"); // loading | ok | pending | expired | error
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        const t = localStorage.getItem("token") || localStorage.getItem("authToken") || localStorage.getItem("accessToken") || localStorage.getItem("jwt") || (JSON.parse(localStorage.getItem("user") || "{}").token || "");
        if (!t) {
          router.push(`/login?next=/student/books/view/${token}`);
          return;
        }

        // ✅ One API - backend will find by ID or by viewToken
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/book-orders/${token}/view-info`,
            { headers: { Authorization: `Bearer ${t}` } }
          );

        const data = await res.json();

        if (!res.ok) {
          // Backend sends: PENDING / PAID check / Link expired
          if (data?.status === "PENDING" || data?.message?.includes("PENDING")) {
            setStatus("pending");
          } else {
            setStatus("expired");
          }
          setErrorMsg(data?.message || "");
          return;
        }

        // ✅ Backend returns secure pdf url - NOT direct localhost:5000 file
        setPdfUrl(data.pdfUrl || data.url || "");
        setTitle(data.title || data.bookTitle || "Book");
        setStatus("ok");
      } catch (e) {
        setStatus("error");
      }
    };

    load();
  }, [token, router]);

  // ✅ Loading
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#0a1628] flex items-center justify-center text-white">
        {lang === "bn" ? "লোড হচ্ছে..." : "Loading..."}
      </div>
    );
  }

  // ✅ PENDING - Admin not verified yet
  if (status === "pending") {
    return (
      <div className="min-h-screen bg-[#0a1628] flex flex-col items-center justify-center gap-4 text-white px-4 text-center">
        <p>{lang === "bn" ? "পেমেন্ট যাচাইয়ের অপেক্ষায় - অ্যাডমিন TrxID চেক করছে।" : "Waiting for Admin Verification - Admin is checking your TrxID."}</p>
        <button
          onClick={() => router.push("/student/books/my-books")}
          className="bg-teal-400 text-black font-bold px-5 py-2.5 rounded-lg"
        >
          {lang === "bn" ? "← আমার বইয়ে ফিরুন" : "← Back to My Books"}
        </button>
      </div>
    );
  }

  // ✅ Expired / Error / Not Verified
  if (status === "expired" || status === "error") {
    return (
      <div className="min-h-screen bg-[#0a1628] flex flex-col items-center justify-center gap-4 text-white px-4 text-center">
        <p>{lang === "bn" ? "পেমেন্ট যাচাই হয়নি / লিংক মেয়াদ শেষ" : "Payment not verified / Link expired"}</p>
        {errorMsg && <p className="text-sm text-gray-400">{errorMsg}</p>}
        <button
          onClick={() => router.push("/student/books/my-books")}
          className="bg-teal-400 text-black font-bold px-5 py-2.5 rounded-lg"
        >
          {lang === "bn" ? "← আমার বইয়ে ফিরুন" : "← Back to My Books"}
        </button>
      </div>
    );
  }

  // ✅ PAID - View Only, No Download
  return (
    <div className="min-h-screen bg-[#0a1628] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#0f2038] text-white">
        <h1 className="font-bold truncate">{title}</h1>
        <button
          onClick={() => router.push("/student/books/my-books")}
          className="bg-teal-400 text-black font-bold px-4 py-2 rounded-lg text-sm shrink-0"
        >
          {lang === "bn" ? "← আমার বইয়ে ফিরুন" : "← Back to My Books"}
        </button>
      </div>

      {/* PDF - View Only */}
      <div className="flex-1 w-full" onContextMenu={(e) => e.preventDefault()}>
        <iframe
          src={`${pdfUrl}#toolbar=0&navpanes=0&download=0`}
          className="w-full h-[calc(100vh-60px)] border-0"
          title={title}
        />
      </div>
    </div>
  );
}