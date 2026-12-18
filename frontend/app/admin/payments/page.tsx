"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useLang } from "@/lib/language-context";

interface Exam {
  id: number;
  title: string;
  targetExam: string;
}

interface ExamAccess {
  id: number;
  exam: Exam;
}

interface Student {
  id: number;
  name: string;
  email: string;
  phone: string;
  targetExam: string;
  avatarUrl: string | null;
}

interface PaymentRequest {
  id: number;
  method: string;
  transactionId: string;
  amount: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  student: Student;
  examAccesses: ExamAccess[];
}

interface PaymentStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  totalEarned: number;
}

const initialStats: PaymentStats = {
  total: 0, pending: 0, approved: 0, rejected: 0, totalEarned: 0,
};

export default function AdminPaymentsPage() {
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);

  const methodLabel = (method: string) => {
    const m = String(method || "").toLowerCase();
    if (m === "bkash") return "🟣 bKash";
    if (m === "nagad") return "🟠 Nagad";
    if (m === "rocket") return "🟣 Rocket";
    if (m === "sslcommerz") return "💳 SSLCommerz";
    if (m === "cod") return "💵 " + L("ক্যাশ অন ডেলিভারি", "Cash on Delivery");
    if (m === "free") return "🎁 " + L("ফ্রি", "FREE");
    if (m === "cash") return "💵 " + L("ক্যাশ", "Cash");
    return `💳 ${method}`;
  };

  const [payments, setPayments] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("PENDING");
  const [stats, setStats] = useState<PaymentStats>(initialStats);

  const [approveModal, setApproveModal] = useState<PaymentRequest | null>(null);
  const [allExams, setAllExams] = useState<Exam[]>([]);
  const [selectedExamIds, setSelectedExamIds] = useState<number[]>([]);
  const [examLoading, setExamLoading] = useState(false);
  const [approveLoading, setApproveLoading] = useState(false);
  const [rejectLoading, setRejectLoading] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [freeModal, setFreeModal] = useState<PaymentRequest | null>(null);
  const [freeCategory, setFreeCategory] = useState("Exam Access - Free");
  const [freeReason, setFreeReason] = useState("Poor student - manual free approve");
  const [freeLoading, setFreeLoading] = useState(false);

  const [freeEmail, setFreeEmail] = useState("");
  const [freeGrantCategory, setFreeGrantCategory] = useState("Exam Access - Free");
  const [freeGrantReason, setFreeGrantReason] = useState("");

  const loadData = async () => {
    setLoading(true); setErrorMsg("");
    try {
      const [paymentsData, statsData] = await Promise.all([
        api<PaymentRequest[]>(`/payments/all?status=${filterStatus}`),
        api<PaymentStats>("/payments/stats"),
      ]);
      setPayments(Array.isArray(paymentsData) ? paymentsData : []);
      setStats(statsData);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : L("পেমেন্ট রিকোয়েস্ট লোড করা যায়নি।", "Unable to load payment requests."));
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [filterStatus]);

  const openApproveModal = async (payment: PaymentRequest) => {
    setApproveModal(payment); setSelectedExamIds([]); setAllExams([]); setErrorMsg(""); setExamLoading(true);
    try {
      const data = await api<{ exams: Exam[] }>("/exams");
      setAllExams(Array.isArray(data.exams) ? data.exams : []);
    } catch (error) { setErrorMsg(error instanceof Error ? error.message : L("পরীক্ষা লোড করা যায়নি।", "Unable to load exams.")); }
    finally { setExamLoading(false); }
  };

  const openFreeModal = async (payment: PaymentRequest) => {
    setFreeModal(payment); setSelectedExamIds([]); setAllExams([]); setErrorMsg(""); setExamLoading(true);
    setFreeCategory("Exam Access - Free");
    setFreeReason("Poor student - manual free approve");
    try {
      const data = await api<{ exams: Exam[] }>("/exams");
      setAllExams(Array.isArray(data.exams) ? data.exams : []);
    } catch (error) { setErrorMsg(error instanceof Error ? error.message : L("পরীক্ষা লোড করা যায়নি।", "Unable to load exams.")); }
    finally { setExamLoading(false); }
  };

  const matchingExams = (approveModal || freeModal)
    ? allExams.filter((exam) => String(exam.targetExam).toLowerCase() === String((approveModal || freeModal)?.student.targetExam).toLowerCase())
    : [];

  const toggleExam = (examId: number) => {
    setSelectedExamIds((prev) => prev.includes(examId) ? prev.filter((id) => id !== examId) : [...prev, examId]);
  };

  const handleApprove = async () => {
    if (!approveModal) return;
    if (selectedExamIds.length === 0) { setErrorMsg(L("আনলক করতে কমপক্ষে একটি পরীক্ষা সিলেক্ট করুন।", "Please select at least one exam to unlock.")); return; }
    setApproveLoading(true); setErrorMsg("");
    try {
      await api(`/payments/approve/${approveModal.id}`, { method: "PUT", body: { examIds: selectedExamIds } });
      setSuccessMsg(L(`${approveModal.student.name} এর পেমেন্ট অনুমোদিত হয়েছে এবং পরীক্ষা আনলক হয়েছে।`, `Payment approved and exams unlocked for ${approveModal.student.name}.`));
      setApproveModal(null); setSelectedExamIds([]); await loadData();
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (error) { setErrorMsg(error instanceof Error ? error.message : L("পেমেন্ট অনুমোদন করা যায়নি।", "Unable to approve payment.")); }
    finally { setApproveLoading(false); }
  };

  const handleFreeApprove = async () => {
    if (!freeModal) return;
    if (selectedExamIds.length === 0 && freeCategory === "Exam Access - Free") { setErrorMsg(L("ফ্রিতে আনলক করতে কমপক্ষে একটি পরীক্ষা সিলেক্ট করুন।", "Please select at least one exam to unlock for free.")); return; }
    setFreeLoading(true); setErrorMsg("");
    try {
      try {
        await api(`/payments/free-approve/${freeModal.id}`, {
          method: "PUT",
          body: { examIds: selectedExamIds, category: freeCategory, reason: freeReason, isFree: true, amount: 0 },
        });
      } catch {
        await api(`/payments/approve/${freeModal.id}`, {
          method: "PUT",
          body: { examIds: selectedExamIds, category: freeCategory, reason: freeReason, isFree: true, amount: 0 },
        });
      }
      setSuccessMsg(`🎁 ${L("ফ্রি অ্যাক্সেস দেওয়া হয়েছে", "FREE access granted to")} ${freeModal.student.name} - ${freeCategory} - ${L("কারণ:", "Reason:")} ${freeReason}`);
      setFreeModal(null); setSelectedExamIds([]); await loadData();
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (error) { setErrorMsg(error instanceof Error ? error.message : L("ফ্রি অ্যাক্সেস দেওয়া যায়নি।", "Unable to grant free access.")); }
    finally { setFreeLoading(false); }
  };

  const handleDirectFreeGrant = async () => {
    if (!freeEmail.trim()) { setErrorMsg(L("ফ্রি দেওয়ার জন্য শিক্ষার্থীর ইমেইল / ফোন দিন।", "Enter student email / phone for free grant.")); return; }
    setFreeLoading(true); setErrorMsg("");
    try {
      await api(`/payments/grant-free`, {
        method: "POST",
        body: { email: freeEmail.trim(), phone: freeEmail.trim(), category: freeGrantCategory, reason: freeGrantReason || "Poor student - manual free approve", examIds: [] },
      });
      setSuccessMsg(`🎁 ${L("ফ্রি অ্যাক্সেস দেওয়া হয়েছে", "Free access granted to")} ${freeEmail} - ${freeGrantCategory}`);
      setFreeEmail(""); setFreeGrantReason("");
      await loadData();
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (error) {
      setErrorMsg(L("ব্যাকএন্ডে /payments/grant-free এখনো নেই। পেমেন্ট রিকোয়েস্টে ফ্রি অনুমোদন ব্যবহার করুন, অথবা ব্যাকএন্ড ফাইল দিন আমি যোগ করে দিব।", "Backend /payments/grant-free not found yet. Use Free Approve on a payment request, or paste your backend file and I will add it."));
    } finally { setFreeLoading(false); }
  };

  const handleReject = async (id: number, studentName: string) => {
    const confirmed = window.confirm(L(`${studentName} এর পেমেন্ট প্রত্যাখ্যান করবেন?`, `Reject payment from ${studentName}?`));
    if (!confirmed) return;
    setRejectLoading(id); setErrorMsg("");
    try {
      await api(`/payments/reject/${id}`, { method: "PUT" });
      setSuccessMsg(L(`${studentName} এর পেমেন্ট প্রত্যাখ্যান করা হয়েছে।`, `Payment from ${studentName} rejected.`));
      await loadData();
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (error) { setErrorMsg(error instanceof Error ? error.message : L("পেমেন্ট প্রত্যাখ্যান করা যায়নি।", "Unable to reject payment.")); }
    finally { setRejectLoading(null); }
  };

  const copyTrx = (trx: string) => {
    navigator.clipboard?.writeText(trx);
    setSuccessMsg(`${L("TrxID কপি হয়েছে:", "TrxID copied:")} ${trx}`);
    setTimeout(() => setSuccessMsg(""), 2500);
  };

  const statusBadge = (status: string) => {
    if (status === "APPROVED") return <span className="rounded-full bg-green-500/15 border border-green-500/30 px-2 py-1 text-xs font-medium text-green-300">{L("অনুমোদিত", "Approved")}</span>;
    if (status === "REJECTED") return <span className="rounded-full bg-red-500/15 border border-red-500/30 px-2 py-1 text-xs font-medium text-red-300">{L("প্রত্যাখ্যাত", "Rejected")}</span>;
    return <span className="rounded-full bg-yellow-500/15 border border-yellow-500/30 px-2 py-1 text-xs font-medium text-yellow-300">{L("পেন্ডিং", "Pending")}</span>;
  };

  const freeOptions = (
    <>
      <option value="Exam Access - Free">{L("পরীক্ষার অ্যাক্সেস - ফ্রি", "Exam Access - Free")}</option>
      <option value="Book (PDF) - Free">{L("বই (PDF) - ফ্রি", "Book (PDF) - Free")}</option>
      <option value="Book (Physical) + Free Delivery - Free">{L("বই (ফিজিক্যাল) + ফ্রি ডেলিভারি - ফ্রি", "Book (Physical) + Free Delivery - Free")}</option>
      <option value="Full Free - Exam + Book">{L("সম্পূর্ণ ফ্রি - পরীক্ষা + বই", "Full Free - Exam + Book")}</option>
      <option value="Free Trial - Extra Days">{L("ফ্রি ট্রায়াল - অতিরিক্ত দিন", "Free Trial - Extra Days")}</option>
    </>
  );

  return (
    <div className="min-h-screen bg-[#0B1220] text-white">
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="text-2xl font-bold text-white">💳 {L("পেমেন্ট রিকোয়েস্ট", "Payment Requests")}</h1>
      <p className="mt-1 text-sm text-slate-400">{L("শিক্ষার্থীর পেমেন্ট দেখুন, ট্রানজ্যাকশন ID যাচাই করুন এবং পরীক্ষা আনলক করুন। অ্যাডমিন গরিব শিক্ষার্থীর জন্য ফ্রি অ্যাক্সেসও দিতে পারবেন।", "Review student payments, verify transaction IDs, and unlock exams. Admin can also grant FREE access for poor students.")}</p>

      <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
        <h2 className="font-bold text-white">🎁 {L("ম্যানুয়াল ফ্রি অ্যাক্সেস - গরিব / সমস্যায় থাকা শিক্ষার্থী", "Manual Free Access - Poor / Problem Student")}</h2>
        <p className="mt-1 text-xs text-slate-400">{L("অ্যাডমিন যেকোনো পেমেন্ট ক্যাটাগরিতে ফ্রি দিতে পারবেন - bKash / Nagad / Rocket / TrxID লাগবে না। গরিব শিক্ষার্থী বা যেকোনো সমস্যার জন্য।", "Admin can permit FREE for any payment category - no bKash / Nagad / Rocket / TrxID needed. For poor student or any problem.")}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input value={freeEmail} onChange={(e) => setFreeEmail(e.target.value)} placeholder={L("শিক্ষার্থীর ইমেইল বা ফোন", "Student Email or Phone")} className="rounded-xl border border-teal-400/20 bg-[#0B1220] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500" />
          <select value={freeGrantCategory} onChange={(e) => setFreeGrantCategory(e.target.value)} className="rounded-xl border border-teal-400/20 bg-[#0B1220] px-4 py-3 text-sm text-white">
            {freeOptions}
          </select>
        </div>
        <input value={freeGrantReason} onChange={(e) => setFreeGrantReason(e.target.value)} placeholder={L("কারণ - যেমন গরিব শিক্ষার্থী, পারিবারিক সমস্যা, বন্যা, অসুস্থতা", "Reason - e.g. Poor student, family problem, flood, illness")} className="mt-3 w-full rounded-xl border border-teal-400/20 bg-[#0B1220] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500" />
        <button onClick={handleDirectFreeGrant} disabled={freeLoading} className="mt-3 w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-[#0B1220] hover:bg-amber-400 disabled:opacity-50">
          {freeLoading ? L("দেওয়া হচ্ছে...", "Granting...") : "🎁 " + L("ফ্রি অ্যাক্সেস দিন", "Grant Free Access")}
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-teal-400/20 bg-[#10263A] p-4 text-center"><p className="text-2xl font-bold text-white">{stats.total}</p><p className="text-xs text-slate-400">{L("মোট রিকোয়েস্ট", "Total Requests")}</p></div>
        <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-center"><p className="text-2xl font-bold text-yellow-300">{stats.pending}</p><p className="text-xs text-yellow-400/80">{L("পেন্ডিং", "Pending")}</p></div>
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-center"><p className="text-2xl font-bold text-green-300">{stats.approved}</p><p className="text-xs text-green-400/80">{L("অনুমোদিত", "Approved")}</p></div>
        <div className="rounded-xl border border-teal-400/30 bg-teal-500/10 p-4 text-center"><p className="text-2xl font-bold text-[#2dd4bf]">৳{Number(stats.totalEarned || 0).toLocaleString("en-BD")}</p><p className="text-xs text-teal-300/80">{L("মোট আয়", "Total Earned")}</p></div>
      </div>

      {successMsg && <div className="mt-4 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm font-medium text-green-300">✅ {successMsg}</div>}
      {errorMsg && !approveModal && !freeModal && <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">❌ {errorMsg}</div>}

      <div className="mt-6 flex flex-wrap gap-2">
        {["PENDING", "APPROVED", "REJECTED"].map((status) => (
          <button key={status} type="button" onClick={() => setFilterStatus(status)} className={`rounded-lg px-4 py-2 text-sm font-medium border ${filterStatus === status ? "bg-[#2dd4bf] text-[#0B1220] border-[#2dd4bf]" : "bg-[#10263A] text-slate-300 border-teal-400/20"}`}>
            {status === "PENDING" && `⏳ ${L("পেন্ডিং", "Pending")} (${stats.pending})`}
            {status === "APPROVED" && `✅ ${L("অনুমোদিত", "Approved")} (${stats.approved})`}
            {status === "REJECTED" && `❌ ${L("প্রত্যাখ্যাত", "Rejected")} (${stats.rejected})`}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {loading ? <div className="rounded-xl border border-teal-400/20 bg-[#10263A] p-8 text-center"><p className="text-sm text-slate-400">{L("লোড হচ্ছে...", "Loading...")}</p></div>
        : payments.length === 0 ? <div className="rounded-xl border border-teal-400/20 bg-[#10263A] p-8 text-center"><p className="text-sm text-slate-400">{L("কোনো পেমেন্ট পাওয়া যায়নি।", `No ${filterStatus.toLowerCase()} payments found.`)}</p></div>
        : (
          <div className="space-y-4">
            {payments.map((payment) => (
              <div key={payment.id} className="rounded-xl border border-teal-400/20 bg-[#10263A] p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-500/15 border border-teal-400/30 text-sm font-bold text-teal-300">{(payment.student?.name || "S").charAt(0).toUpperCase()}</div>
                      <div><p className="font-semibold text-white">{payment.student?.name || L("অজানা", "Unknown")}</p><p className="break-all text-xs text-slate-400">{payment.student?.email || L("ইমেইল নেই", "No email")}</p></div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
                      <span>📱 {payment.student?.phone || L("ফোন নেই", "No phone")}</span>
                      <span>🎯 {payment.student?.targetExam || L("টার্গেট নেই", "No target")}</span>
                      <span>{methodLabel(payment.method)} — <strong className="text-slate-200">{payment.transactionId}</strong> <button onClick={() => copyTrx(payment.transactionId)} className="ml-1 rounded bg-white/10 px-1.5 py-0.5 text- text-teal-300">{L("কপি", "Copy")}</button></span>
                      <span>📅 {new Date(payment.createdAt).toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short" })}</span>
                    </div>
                    {payment.examAccesses?.length > 0 && (
                      <div className="mt-3"><p className="mb-1 text-xs font-semibold text-slate-400">{L("আনলক করা পরীক্ষা", "Unlocked Exams")}</p><div className="flex flex-wrap gap-1">{payment.examAccesses.map((a) => <span key={a.id} className="rounded-full bg-teal-500/10 border border-teal-400/20 px-2 py-1 text-xs text-teal-300">{a.exam?.title || L("পরীক্ষা", "Exam")}</span>)}</div></div>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <div className="flex items-center gap-2"><span className="font-bold text-white">৳{Number(payment.amount).toLocaleString("en-BD")}</span>{statusBadge(payment.status)}</div>
                    {payment.status === "PENDING" && (
                      <div className="flex flex-wrap gap-2 justify-end">
                        <button type="button" onClick={() => openApproveModal(payment)} className="rounded-lg bg-[#2dd4bf] px-3 py-2 text-xs font-semibold text-[#0B1220]">✅ {L("অনুমোদন", "Approve")}</button>
                        <button type="button" onClick={() => openFreeModal(payment)} className="rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-[#0B1220] hover:bg-amber-400">🎁 {L("ফ্রি অনুমোদন", "Free Approve")}</button>
                        <button type="button" disabled={rejectLoading === payment.id} onClick={() => handleReject(payment.id, payment.student?.name || L("এই শিক্ষার্থী", "this student"))} className="rounded-lg bg-red-500/15 border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-300 disabled:opacity-50">{rejectLoading === payment.id ? L("প্রত্যাখ্যান হচ্ছে...", "Rejecting...") : "❌ " + L("প্রত্যাখ্যান", "Reject")}</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {approveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-teal-400/20 bg-[#10263A] p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white">{L("পেমেন্ট অনুমোদন করুন", "Approve Payment")}</h2>
            <div className="mt-3 rounded-xl bg-[#0B1220] border border-teal-400/20 p-4"><p className="font-semibold text-white">{approveModal.student.name}</p><p className="mt-1 text-xs text-slate-400">{approveModal.student.email}</p><div className="mt-3 flex gap-3 text-sm text-slate-300"><span>{L("টাকা:", "Amount:")} <strong className="text-white">৳{approveModal.amount}</strong></span><span>TrxID: <strong className="text-white">{approveModal.transactionId}</strong></span></div></div>
            <div className="mt-5"><h3 className="text-sm font-semibold text-white">{L("আনলক করার পরীক্ষা সিলেক্ট করুন", "Select Exams to Unlock")}</h3>
              {examLoading ? <p className="mt-5 text-center text-sm text-slate-400">{L("পরীক্ষা লোড হচ্ছে...", "Loading exams...")}</p> : matchingExams.length === 0 ? <div className="mt-4 rounded-lg bg-amber-500/10 border border-amber-500/20 p-4 text-sm text-amber-200">{approveModal.student.targetExam} {L("এর জন্য কোনো পরীক্ষা নেই", "No exams for")}</div> : (
                <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">{matchingExams.map((exam) => { const already = approveModal.examAccesses?.some((a) => a.exam?.id === exam.id); return (<label key={exam.id} className={`flex items-center gap-3 rounded-lg border px-3 py-3 ${already ? "bg-teal-500/10 border-teal-400/30" : "cursor-pointer hover:bg-white/5 border-white/10"}`}><input type="checkbox" checked={already || selectedExamIds.includes(exam.id)} disabled={already} onChange={() => toggleExam(exam.id)} className="h-4 w-4 accent-teal-400" /><div className="flex-1"><p className="text-sm font-medium text-white">{exam.title}</p><p className="text-xs text-slate-400">{exam.targetExam}</p></div>{already && <span className="text-xs text-teal-300">{L("ইতিমধ্যে আনলক", "Already unlocked")}</span>}</label>); })}</div>
              )}
            </div>
            {errorMsg && <p className="mt-3 rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-300">{errorMsg}</p>}
            <div className="mt-5 flex gap-3"><button onClick={handleApprove} disabled={approveLoading || selectedExamIds.length === 0} className="flex-1 rounded-xl bg-[#2dd4bf] py-3 text-sm font-semibold text-[#0B1220] disabled:opacity-50">{approveLoading ? L("অনুমোদন হচ্ছে...", "Approving...") : "✅ " + L("অনুমোদন ও আনলক", "Approve & Unlock")}</button><button onClick={() => { setApproveModal(null); setSelectedExamIds([]); setErrorMsg(""); }} className="flex-1 rounded-xl bg-white/10 py-3 text-sm font-semibold text-white">{L("বাতিল", "Cancel")}</button></div>
          </div>
        </div>
      )}

      {freeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-amber-500/30 bg-[#10263A] p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white">🎁 {L("ফ্রি অনুমোদন - পেমেন্ট লাগবে না", "Free Approve - No Payment Needed")}</h2>
            <p className="mt-1 text-xs text-slate-400">{L("গরিব শিক্ষার্থী / যেকোনো সমস্যার জন্য - অ্যাডমিন ম্যানুয়ালি ফ্রি দিবেন।", "For poor student / any problem - admin manually permits free.")}</p>
            <div className="mt-3 rounded-xl bg-amber-500/10 border border-amber-500/20 p-4"><p className="font-semibold text-white">{freeModal.student.name}</p><p className="mt-1 text-xs text-slate-400">{freeModal.student.email} • {freeModal.student.phone}</p><p className="mt-2 text-sm text-slate-300">{L("আসল টাকা:", "Original Amount:")} <strong className="text-white">৳{freeModal.amount}</strong> → <strong className="text-green-300">{L("ফ্রি", "FREE")} ৳0</strong></p></div>

            <div className="mt-4">
              <label className="text-sm font-semibold text-white">{L("ক্যাটাগরি - কী ফ্রি দিবেন?", "Category - What to give FREE?")}</label>
              <select value={freeCategory} onChange={(e) => setFreeCategory(e.target.value)} className="mt-1 w-full rounded-xl border border-teal-400/20 bg-[#0B1220] px-4 py-3 text-sm text-white">
                {freeOptions}
              </select>
            </div>
            <div className="mt-3">
              <label className="text-sm font-semibold text-white">{L("কারণ", "Reason")}</label>
              <input value={freeReason} onChange={(e) => setFreeReason(e.target.value)} placeholder={L("যেমন গরিব শিক্ষার্থী, পারিবারিক সমস্যা", "e.g. Poor student, family problem")} className="mt-1 w-full rounded-xl border border-teal-400/20 bg-[#0B1220] px-4 py-3 text-sm text-white placeholder:text-slate-500" />
            </div>

            <div className="mt-4"><h3 className="text-sm font-semibold text-white">{L("ফ্রিতে আনলক করার পরীক্ষা সিলেক্ট করুন", "Select Exams to Unlock for FREE")}</h3>
              {examLoading ? <p className="mt-3 text-center text-sm text-slate-400">{L("লোড হচ্ছে...", "Loading...")}</p> : matchingExams.length === 0 ? <div className="mt-3 rounded-lg bg-amber-500/10 border border-amber-500/20 p-4 text-sm text-amber-200">{freeModal.student.targetExam} {L("এর জন্য কোনো পরীক্ষা নেই - কিন্তু বইয়ের জন্য ফ্রি ক্যাটাগরি প্রযোজ্য।", "No exams for - but Free category still applies for Book.")}</div> : (
                <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">{matchingExams.map((exam) => { const already = freeModal.examAccesses?.some((a) => a.exam?.id === exam.id); return (<label key={exam.id} className="flex items-center gap-3 rounded-lg border border-white/10 px-3 py-3 cursor-pointer hover:bg-white/5"><input type="checkbox" checked={already || selectedExamIds.includes(exam.id)} disabled={already} onChange={() => toggleExam(exam.id)} className="h-4 w-4 accent-amber-500" /><div className="flex-1"><p className="text-sm font-medium text-white">{exam.title}</p><p className="text-xs text-slate-400">{exam.targetExam}</p></div></label>); })}</div>
              )}
            </div>
            {errorMsg && <p className="mt-3 rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-300">{errorMsg}</p>}
            <div className="mt-5 flex gap-3"><button onClick={handleFreeApprove} disabled={freeLoading} className="flex-1 rounded-xl bg-amber-500 py-3 text-sm font-semibold text-[#0B1220] disabled:opacity-50">{freeLoading ? L("ফ্রি দেওয়া হচ্ছে...", "Granting Free...") : "🎁 " + L("ফ্রি অ্যাক্সেস দিন", "Grant FREE Access")}</button><button onClick={() => { setFreeModal(null); setSelectedExamIds([]); setErrorMsg(""); }} className="flex-1 rounded-xl bg-white/10 py-3 text-sm font-semibold text-white">{L("বাতিল", "Cancel")}</button></div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}