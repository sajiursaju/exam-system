"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useLang } from "@/lib/language-context";

type Payment = {
  id: number;
  orderId?: number;
  name: string;
  phone?: string;
  email?: string;
  type: string;
  title: string;
  total: number;
  status: string;
  paymentMethod: string;
  transactionId?: string;
  createdAt: string;
};

export default function AdminRevenue() {
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [method, setMethod] = useState("ALL");
  const [search, setSearch] = useState("");

  async function load() {
    setLoading(true);
    try {
      let list: Payment[] = [];

      try {
        const b: any = await api("/admin/book-orders");
        const orders = b.orders || b.bookOrders || b.data || (Array.isArray(b) ? b : []);
        for (const o of orders || []) {
          list.push({
            id: o.id,
            orderId: o.id,
            name: o.name || o.student?.name || "-",
            phone: o.phone || "",
            email: o.email || o.student?.email || "",
            type: "BOOK",
            title: (o.items || []).map((it: any) => it.book?.title || `Book #${it.bookId}`).join(", ") || "Book Order",
            total: Number(o.total || 0),
            status: o.status || "PENDING",
            paymentMethod: o.paymentMethod || "-",
            transactionId: o.transactionId || "-",
            createdAt: o.createdAt,
          });
        }
      } catch (e) { console.log("book orders failed", e); }

      try {
        const p: any = await api("/admin/payments");
        const arr = p.payments || p.data || (Array.isArray(p) ? p : []);
        for (const x of arr || []) {
          if (list.some((l) => l.transactionId === x.transactionId && l.transactionId !== "-")) continue;
          list.push({
            id: x.id,
            orderId: x.orderId,
            name: x.name || x.student?.name || x.user?.name || "-",
            phone: x.phone || "",
            email: x.email || "",
            type: x.type || x.category || "COURSE",
            title: x.title || x.course?.title || x.book?.title || "Payment",
            total: Number(x.total || x.amount || 0),
            status: x.status || "PENDING",
            paymentMethod: x.paymentMethod || x.method || "-",
            transactionId: x.transactionId || x.trxId || "-",
            createdAt: x.createdAt,
          });
        }
      } catch (e) { /* no /admin/payments yet - book orders only */ }

      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setPayments(list);
    } catch (e) {
      console.log(e);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const stats = useMemo(() => {
    const paid = payments.filter((p) => ["PAID", "DELIVERED", "SHIPPED", "COMPLETED", "SUCCESS"].includes(p.status));
    const pending = payments.filter((p) => p.status === "PENDING");
    const cancelled = payments.filter((p) => ["CANCELLED", "REJECTED", "FAILED"].includes(p.status));
    const totalRevenue = paid.reduce((s, p) => s + p.total, 0);
    const pendingAmount = pending.reduce((s, p) => s + p.total, 0);
    const today = new Date().toDateString();
    const todayRevenue = paid.filter((p) => new Date(p.createdAt).toDateString() === today).reduce((s, p) => s + p.total, 0);
    const thisMonth = new Date().getMonth();
    const monthRevenue = paid.filter((p) => new Date(p.createdAt).getMonth() === thisMonth).reduce((s, p) => s + p.total, 0);
    return { totalRevenue, pendingAmount, todayRevenue, monthRevenue, paidCount: paid.length, pendingCount: pending.length, cancelledCount: cancelled.length, totalCount: payments.length };
  }, [payments]);

  const methods = useMemo(() => {
    const m = new Set(payments.map((p) => p.paymentMethod));
    return ["ALL", ...Array.from(m)];
  }, [payments]);

  const shown = payments.filter((p) => {
    if (filter !== "ALL" && p.status !== filter) return false;
    if (method !== "ALL" && p.paymentMethod !== method) return false;
    if (search && !`${p.name} ${p.phone} ${p.title} ${p.transactionId}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const shownTotal = shown.filter((p) => ["PAID", "DELIVERED", "SHIPPED", "COMPLETED", "SUCCESS"].includes(p.status)).reduce((s, p) => s + p.total, 0);

  const statusLabel = (s: string) =>
    s === "ALL" ? L("সব", "ALL") :
    s === "PAID" ? L("পেইড", "PAID") :
    s === "PENDING" ? L("পেন্ডিং", "PENDING") :
    s === "SHIPPED" ? L("পাঠানো হয়েছে", "SHIPPED") :
    s === "DELIVERED" ? L("ডেলিভারি হয়েছে", "DELIVERED") :
    s === "CANCELLED" ? L("বাতিল", "CANCELLED") :
    s === "REJECTED" ? L("প্রত্যাখ্যাত", "REJECTED") :
    s === "COMPLETED" ? L("সম্পন্ন", "COMPLETED") :
    s === "SUCCESS" ? L("সফল", "SUCCESS") :
    s === "FAILED" ? L("ব্যর্থ", "FAILED") : s;

  const typeLabel = (t: string) =>
    t === "BOOK" ? L("বই", "BOOK") :
    t === "COURSE" ? L("কোর্স", "COURSE") :
    t === "EXAM" ? L("পরীক্ষা", "EXAM") : t;

  const cards = [
    { label: L("মোট আয় (পেইড)", "Total Revenue (PAID)"), value: `৳${stats.totalRevenue}`, sub: `${stats.paidCount} ${L("টি পেইড পেমেন্ট", "paid payments")}`, color: "text-[#2dd4bf] border-teal-400/30" },
    { label: L("আজকের আয়", "Today Revenue"), value: `৳${stats.todayRevenue}`, sub: L("আজ পেইড হয়েছে", "Paid today"), color: "text-white border-teal-400/20" },
    { label: L("এই মাস", "This Month"), value: `৳${stats.monthRevenue}`, sub: L("এই মাসে পেইড হয়েছে", "Paid this month"), color: "text-white border-teal-400/20" },
    { label: L("পেন্ডিং টাকা", "Pending Amount"), value: `৳${stats.pendingAmount}`, sub: `${stats.pendingCount} ${L("টি পেন্ডিং", "pending")}`, color: "text-yellow-300 border-yellow-500/30" },
  ];

  return (
    <div className="min-h-screen bg-[#0B1220] text-white">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black">💰 {L("আয় - সব পেমেন্ট", "Revenue - All Payments")}</h1>
            <p className="mt-1 text-sm text-slate-400">{stats.totalCount} {L("টি মোট পেমেন্ট", "total payments")} • {stats.paidCount} {L("পেইড", "paid")} • {stats.pendingCount} {L("পেন্ডিং", "pending")} • {stats.cancelledCount} {L("বাতিল", "cancelled")}</p>
          </div>
          <button onClick={load} className="rounded-full border border-teal-400/30 bg-[#10263A] px-4 py-2 text-xs font-bold text-slate-200">↻ {L("রিফ্রেশ", "Refresh")}</button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {cards.map((c) => (
            <div key={c.label} className={`rounded-xl border bg-[#10263A] p-4 ${c.color}`}>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{c.label}</p>
              <p className="mt-2 text-2xl font-black">{c.value}</p>
              <p className="mt-1 text-xs text-slate-400">{c.sub}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={L("নাম / ফোন / TrxID / শিরোনাম খুঁজুন...", "Search name / phone / TrxID / title...")}
            className="w-full rounded-full border border-teal-400/20 bg-[#10263A] px-4 py-2 text-sm text-white outline-none placeholder:text-slate-500 md:w-72" />
          {["ALL", "PAID", "PENDING", "SHIPPED", "DELIVERED", "CANCELLED"].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-full border px-4 py-2 text-xs font-bold ${filter === f ? "bg-[#2dd4bf] text-[#0B1220] border-[#2dd4bf]" : "bg-[#10263A] text-slate-300 border-teal-400/20"}`}>{statusLabel(f)}</button>
          ))}
          <select value={method} onChange={(e) => setMethod(e.target.value)} className="rounded-full border border-teal-400/20 bg-[#10263A] px-4 py-2 text-xs font-bold text-slate-200 outline-none">
            {methods.map((m) => <option key={m} value={m}>{m === "ALL" ? L("সব মাধ্যম", "All Methods") : m}</option>)}
          </select>
        </div>

        <p className="mt-4 text-sm text-slate-400">{L("দেখানো হচ্ছে", "Showing")} {shown.length} {L("টি পেমেন্ট", "payments")} • {L("এই ভিউতে পেইড মোট:", "Paid total in this view:")} <span className="font-black text-[#2dd4bf]">৳{shownTotal}</span></p>

        {loading ? (
          <p className="mt-6 text-slate-400">{L("পেমেন্ট লোড হচ্ছে...", "Loading payments...")}</p>
        ) : shown.length === 0 ? (
          <p className="mt-6 rounded-xl border border-teal-400/20 bg-[#10263A] p-8 text-center text-slate-400">{L("কোনো পেমেন্ট পাওয়া যায়নি", "No payments found")}</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-teal-400/20 bg-[#10263A]">
            <table className="w-full min-w- text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">{L("তারিখ", "Date")}</th>
                  <th className="px-4 py-3">{L("ক্রেতা", "Customer")}</th>
                  <th className="px-4 py-3">{L("আইটেম", "Item")}</th>
                  <th className="px-4 py-3">{L("মাধ্যম / TrxID", "Method / TrxID")}</th>
                  <th className="px-4 py-3">{L("স্ট্যাটাস", "Status")}</th>
                  <th className="px-4 py-3 text-right">{L("টাকা", "Amount")}</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => (
                  <tr key={`${p.type}-${p.id}-${p.transactionId}`} className="border-b border-white/5 hover:bg-white/5">
                    <td className="px-4 py-3 text-xs text-slate-400">{new Date(p.createdAt).toLocaleDateString()}<br /><span className="text-slate-500">{new Date(p.createdAt).toLocaleTimeString()}</span></td>
                    <td className="px-4 py-3"><p className="font-bold text-white">{p.name}</p><p className="text-xs text-slate-400">{p.phone || p.email || ""}</p></td>
                    <td className="px-4 py-3"><span className="rounded-full bg-teal-500/10 border border-teal-400/20 px-2 py-0.5 text- font-bold text-teal-300">{typeLabel(p.type)}</span><p className="mt-1 text-slate-300">{p.title}</p></td>
                    <td className="px-4 py-3 text-xs text-slate-300">{p.paymentMethod}<br /><span className="text-slate-500">{p.transactionId}</span></td>
                    <td className="px-4 py-3"><span className={`rounded-full px-3 py-1 text-xs font-bold ${["PAID", "DELIVERED", "SHIPPED", "COMPLETED", "SUCCESS"].includes(p.status) ? "bg-green-500/15 text-green-300 border border-green-500/30" : p.status === "PENDING" ? "bg-yellow-500/15 text-yellow-300 border border-yellow-500/30" : "bg-red-500/15 text-red-300 border border-red-500/30"}`}>{statusLabel(p.status)}</span></td>
                    <td className="px-4 py-3 text-right font-black text-white">৳{p.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}