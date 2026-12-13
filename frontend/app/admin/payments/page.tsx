"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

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

  // ===== NEW: MANUAL FREE APPROVE =====
  const [freeModal, setFreeModal] = useState<PaymentRequest | null>(null);
  const [freeCategory, setFreeCategory] = useState("Exam Access - Free");
  const [freeReason, setFreeReason] = useState("Poor student - manual free approve");
  const [freeLoading, setFreeLoading] = useState(false);

  // ===== NEW: DIRECT FREE GRANT BY EMAIL (no payment request needed) =====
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
      setErrorMsg(error instanceof Error ? error.message : "Unable to load payment requests.");
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [filterStatus]);

  const openApproveModal = async (payment: PaymentRequest) => {
    setApproveModal(payment); setSelectedExamIds([]); setAllExams([]); setErrorMsg(""); setExamLoading(true);
    try {
      const data = await api<{ exams: Exam[] }>("/exams");
      setAllExams(Array.isArray(data.exams) ? data.exams : []);
    } catch (error) { setErrorMsg(error instanceof Error ? error.message : "Unable to load exams."); }
    finally { setExamLoading(false); }
  };

  // Open FREE modal - same exams, but no money needed
  const openFreeModal = async (payment: PaymentRequest) => {
    setFreeModal(payment); setSelectedExamIds([]); setAllExams([]); setErrorMsg(""); setExamLoading(true);
    setFreeCategory("Exam Access - Free");
    setFreeReason("Poor student - manual free approve");
    try {
      const data = await api<{ exams: Exam[] }>("/exams");
      setAllExams(Array.isArray(data.exams) ? data.exams : []);
    } catch (error) { setErrorMsg(error instanceof Error ? error.message : "Unable to load exams."); }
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
    if (selectedExamIds.length === 0) { setErrorMsg("Please select at least one exam to unlock."); return; }
    setApproveLoading(true); setErrorMsg("");
    try {
      await api(`/payments/approve/${approveModal.id}`, { method: "PUT", body: { examIds: selectedExamIds } });
      setSuccessMsg(`Payment approved and exams unlocked for ${approveModal.student.name}.`);
      setApproveModal(null); setSelectedExamIds([]); await loadData();
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (error) { setErrorMsg(error instanceof Error ? error.message : "Unable to approve payment."); }
    finally { setApproveLoading(false); }
  };

  // ===== FREE APPROVE - for existing payment request, poor student =====
  const handleFreeApprove = async () => {
    if (!freeModal) return;
    if (selectedExamIds.length === 0 && freeCategory === "Exam Access - Free") { setErrorMsg("Please select at least one exam to unlock for free."); return; }
    setFreeLoading(true); setErrorMsg("");
    try {
      // Try dedicated free endpoint, fallback to normal approve with isFree flag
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
      setSuccessMsg(`🎁 FREE access granted to ${freeModal.student.name} - ${freeCategory} - Reason: ${freeReason}`);
      setFreeModal(null); setSelectedExamIds([]); await loadData();
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (error) { setErrorMsg(error instanceof Error ? error.message : "Unable to grant free access."); }
    finally { setFreeLoading(false); }
  };

  // ===== DIRECT FREE GRANT - student didn't even submit payment, admin grants by email =====
  const handleDirectFreeGrant = async () => {
    if (!freeEmail.trim()) { setErrorMsg("Enter student email / phone for free grant."); return; }
    setFreeLoading(true); setErrorMsg("");
    try {
      await api(`/payments/grant-free`, {
        method: "POST",
        body: { email: freeEmail.trim(), phone: freeEmail.trim(), category: freeGrantCategory, reason: freeGrantReason || "Poor student - manual free approve", examIds: [] },
      });
      setSuccessMsg(`🎁 Free access granted to ${freeEmail} - ${freeGrantCategory}`);
      setFreeEmail(""); setFreeGrantReason("");
      await loadData();
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (error) {
      // If backend doesn't have /grant-free yet, show helpful message
      setErrorMsg("Backend /payments/grant-free not found yet. Use Free Approve on a payment request, or paste your backend file and I will add it.");
    } finally { setFreeLoading(false); }
  };

  const handleReject = async (id: number, studentName: string) => {
    const confirmed = window.confirm(`Reject payment from ${studentName}?`);
    if (!confirmed) return;
    setRejectLoading(id); setErrorMsg("");
    try {
      await api(`/payments/reject/${id}`, { method: "PUT" });
      setSuccessMsg(`Payment from ${studentName} rejected.`);
      await loadData();
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (error) { setErrorMsg(error instanceof Error ? error.message : "Unable to reject payment."); }
    finally { setRejectLoading(null); }
  };

  const statusBadge = (status: string) => {
    if (status === "APPROVED") return <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">Approved</span>;
    if (status === "REJECTED") return <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">Rejected</span>;
    return <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-700">Pending</span>;
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-800">💳 Payment Requests</h1>
      <p className="mt-1 text-sm text-slate-500">Review student payments, verify transaction IDs, and unlock exams. Admin can also grant FREE access for poor students.</p>

      {/* ===== NEW: MANUAL FREE GRANT - ANY CATEGORY ===== */}
      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
        <h2 className="font-bold text-slate-800">🎁 Manual Free Access - Poor / Problem Student</h2>
        <p className="mt-1 text-xs text-slate-600">Admin can permit FREE for any payment category - no bKash / Nagad / TrxID needed. For poor student or any problem.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input value={freeEmail} onChange={(e) => setFreeEmail(e.target.value)} placeholder="Student Email or Phone" className="rounded-xl border bg-white px-4 py-3 text-sm outline-none" />
          <select value={freeGrantCategory} onChange={(e) => setFreeGrantCategory(e.target.value)} className="rounded-xl border bg-white px-4 py-3 text-sm">
            <option>Exam Access - Free</option>
            <option>Book (PDF) - Free</option>
            <option>Book (Physical) + Free Delivery - Free</option>
            <option>Full Free - Exam + Book</option>
            <option>Free Trial - Extra Days</option>
          </select>
        </div>
        <input value={freeGrantReason} onChange={(e) => setFreeGrantReason(e.target.value)} placeholder="Reason - e.g. Poor student, family problem, flood, illness" className="mt-3 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none" />
        <button onClick={handleDirectFreeGrant} disabled={freeLoading} className="mt-3 w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-white hover:bg-amber-600 disabled:opacity-50">
          {freeLoading ? "Granting..." : "🎁 Grant Free Access"}
        </button>
      </div>

      {/* Statistics */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border bg-white p-4 text-center shadow-sm"><p className="text-2xl font-bold">{stats.total}</p><p className="text-xs text-slate-500">Total Requests</p></div>
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-center shadow-sm"><p className="text-2xl font-bold text-yellow-700">{stats.pending}</p><p className="text-xs text-yellow-600">Pending</p></div>
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-center shadow-sm"><p className="text-2xl font-bold text-green-700">{stats.approved}</p><p className="text-xs text-green-600">Approved</p></div>
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-center shadow-sm"><p className="text-2xl font-bold text-teal-700">৳{Number(stats.totalEarned || 0).toLocaleString("en-BD")}</p><p className="text-xs text-teal-600">Total Earned</p></div>
      </div>

      {successMsg && <div className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700">✅ {successMsg}</div>}
      {errorMsg && !approveModal && !freeModal && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">❌ {errorMsg}</div>}

      {/* Filters */}
      <div className="mt-6 flex flex-wrap gap-2">
        {["PENDING", "APPROVED", "REJECTED"].map((status) => (
          <button key={status} type="button" onClick={() => setFilterStatus(status)} className={`rounded-lg px-4 py-2 text-sm font-medium ${filterStatus === status ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600"}`}>
            {status === "PENDING" && `⏳ Pending (${stats.pending})`}
            {status === "APPROVED" && `✅ Approved (${stats.approved})`}
            {status === "REJECTED" && `❌ Rejected (${stats.rejected})`}
          </button>
        ))}
      </div>

      {/* Payment List */}
      <div className="mt-4">
        {loading ? <div className="rounded-xl border bg-white p-8 text-center"><p className="text-sm text-slate-500">Loading...</p></div>
        : payments.length === 0 ? <div className="rounded-xl border bg-white p-8 text-center"><p className="text-sm text-slate-500">No {filterStatus.toLowerCase()} payments found.</p></div>
        : (
          <div className="space-y-4">
            {payments.map((payment) => (
              <div key={payment.id} className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-700">{(payment.student?.name || "S").charAt(0).toUpperCase()}</div>
                      <div><p className="font-semibold">{payment.student?.name || "Unknown"}</p><p className="break-all text-xs text-slate-500">{payment.student?.email || "No email"}</p></div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                      <span>📱 {payment.student?.phone || "No phone"}</span>
                      <span>🎯 {payment.student?.targetExam || "No target"}</span>
                      <span>{payment.method.toLowerCase() === "bkash" ? "🟣 bKash" : payment.method.toLowerCase() === "free" ? "🎁 FREE" : "🟠 Nagad"} — <strong className="text-slate-700">{payment.transactionId}</strong></span>
                      <span>📅 {new Date(payment.createdAt).toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short" })}</span>
                    </div>
                    {payment.examAccesses?.length > 0 && (
                      <div className="mt-3"><p className="mb-1 text-xs font-semibold text-slate-500">Unlocked Exams</p><div className="flex flex-wrap gap-1">{payment.examAccesses.map((a) => <span key={a.id} className="rounded-full bg-teal-50 px-2 py-1 text-xs text-teal-700">{a.exam?.title || "Exam"}</span>)}</div></div>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <div className="flex items-center gap-2"><span className="font-bold">৳{Number(payment.amount).toLocaleString("en-BD")}</span>{statusBadge(payment.status)}</div>
                    {payment.status === "PENDING" && (
                      <div className="flex flex-wrap gap-2 justify-end">
                        <button type="button" onClick={() => openApproveModal(payment)} className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white">✅ Approve</button>
                        {/* NEW - FREE APPROVE */}
                        <button type="button" onClick={() => openFreeModal(payment)} className="rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-600">🎁 Free Approve</button>
                        <button type="button" disabled={rejectLoading === payment.id} onClick={() => handleReject(payment.id, payment.student?.name || "this student")} className="rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">{rejectLoading === payment.id ? "Rejecting..." : "❌ Reject"}</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* NORMAL APPROVE MODAL */}
      {approveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold">Approve Payment</h2>
            <div className="mt-3 rounded-xl bg-slate-50 p-4"><p className="font-semibold">{approveModal.student.name}</p><p className="mt-1 text-xs text-slate-500">{approveModal.student.email}</p><div className="mt-3 flex gap-3 text-sm"><span>Amount: <strong>৳{approveModal.amount}</strong></span><span>TrxID: <strong>{approveModal.transactionId}</strong></span></div></div>
            <div className="mt-5"><h3 className="text-sm font-semibold">Select Exams to Unlock</h3>
              {examLoading ? <p className="mt-5 text-center text-sm">Loading exams...</p> : matchingExams.length === 0 ? <div className="mt-4 rounded-lg bg-orange-50 p-4 text-sm">No exams for {approveModal.student.targetExam}</div> : (
                <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">{matchingExams.map((exam) => { const already = approveModal.examAccesses?.some((a) => a.exam?.id === exam.id); return (<label key={exam.id} className={`flex items-center gap-3 rounded-lg border px-3 py-3 ${already ? "bg-teal-50" : "cursor-pointer hover:bg-slate-50"}`}><input type="checkbox" checked={already || selectedExamIds.includes(exam.id)} disabled={already} onChange={() => toggleExam(exam.id)} className="h-4 w-4 accent-teal-600" /><div className="flex-1"><p className="text-sm font-medium">{exam.title}</p><p className="text-xs text-slate-400">{exam.targetExam}</p></div>{already && <span className="text-xs text-teal-700">Already unlocked</span>}</label>); })}</div>
              )}
            </div>
            {errorMsg && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{errorMsg}</p>}
            <div className="mt-5 flex gap-3"><button onClick={handleApprove} disabled={approveLoading || selectedExamIds.length === 0} className="flex-1 rounded-xl bg-green-600 py-3 text-sm font-semibold text-white disabled:opacity-50">{approveLoading ? "Approving..." : "✅ Approve & Unlock"}</button><button onClick={() => { setApproveModal(null); setSelectedExamIds([]); setErrorMsg(""); }} className="flex-1 rounded-xl bg-slate-100 py-3 text-sm font-semibold">Cancel</button></div>
          </div>
        </div>
      )}

      {/* FREE APPROVE MODAL - NEW */}
      {freeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold">🎁 Free Approve - No Payment Needed</h2>
            <p className="mt-1 text-xs text-slate-500">For poor student / any problem - admin manually permits free.</p>
            <div className="mt-3 rounded-xl bg-amber-50 p-4"><p className="font-semibold">{freeModal.student.name}</p><p className="mt-1 text-xs text-slate-500">{freeModal.student.email} • {freeModal.student.phone}</p><p className="mt-2 text-sm">Original Amount: <strong>৳{freeModal.amount}</strong> → <strong className="text-green-700">FREE ৳0</strong></p></div>

            <div className="mt-4">
              <label className="text-sm font-semibold">Category - What to give FREE?</label>
              <select value={freeCategory} onChange={(e) => setFreeCategory(e.target.value)} className="mt-1 w-full rounded-xl border px-4 py-3 text-sm">
                <option>Exam Access - Free</option>
                <option>Book (PDF) - Free</option>
                <option>Book (Physical) + Free Delivery - Free</option>
                <option>Full Free - Exam + Book</option>
                <option>Free Trial - Extra Days</option>
              </select>
            </div>
            <div className="mt-3">
              <label className="text-sm font-semibold">Reason</label>
              <input value={freeReason} onChange={(e) => setFreeReason(e.target.value)} placeholder="e.g. Poor student, family problem" className="mt-1 w-full rounded-xl border px-4 py-3 text-sm" />
            </div>

            <div className="mt-4"><h3 className="text-sm font-semibold">Select Exams to Unlock for FREE</h3>
              {examLoading ? <p className="mt-3 text-center text-sm">Loading...</p> : matchingExams.length === 0 ? <div className="mt-3 rounded-lg bg-orange-50 p-4 text-sm">No exams for {freeModal.student.targetExam} - but Free category still applies for Book.</div> : (
                <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">{matchingExams.map((exam) => { const already = freeModal.examAccesses?.some((a) => a.exam?.id === exam.id); return (<label key={exam.id} className="flex items-center gap-3 rounded-lg border px-3 py-3 cursor-pointer hover:bg-slate-50"><input type="checkbox" checked={already || selectedExamIds.includes(exam.id)} disabled={already} onChange={() => toggleExam(exam.id)} className="h-4 w-4 accent-amber-500" /><div className="flex-1"><p className="text-sm font-medium">{exam.title}</p><p className="text-xs text-slate-400">{exam.targetExam}</p></div></label>); })}</div>
              )}
            </div>
            {errorMsg && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{errorMsg}</p>}
            <div className="mt-5 flex gap-3"><button onClick={handleFreeApprove} disabled={freeLoading} className="flex-1 rounded-xl bg-amber-500 py-3 text-sm font-semibold text-white disabled:opacity-50">{freeLoading ? "Granting Free..." : "🎁 Grant FREE Access"}</button><button onClick={() => { setFreeModal(null); setSelectedExamIds([]); setErrorMsg(""); }} className="flex-1 rounded-xl bg-slate-100 py-3 text-sm font-semibold">Cancel</button></div>
          </div>
        </div>
      )}
    </div>
  );
}