"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useLang } from "@/lib/language-context";

type OrderItem = {
  id: number;
  bookId: number;
  type: string;
  price: number;
  qty?: number;
  book?: { id: number; title: string; coverImage?: string; system?: string };
};

type Order = {
  id: number;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  district?: string;
  total: number;
  status: string;
  paymentMethod: string;
  transactionId?: string | null;
  createdAt: string;
  items: OrderItem[];
  student?: { name: string; email: string };
};

export default function AdminBookOrders() {
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);

  const paymentLabel = (o: Order) => {
    const m = String(o.paymentMethod || "").toUpperCase();
    if (m === "FREE") return L("ফ্রি • পেমেন্ট নেই", "FREE • No Payment");
    if (m === "COD") return L("COD • ডেলিভারিতে পেমেন্ট", "COD • Pay on Delivery");
    if (m === "BKASH") return L("bKash • অগ্রিম", "bKash • Advance");
    if (m === "NAGAD") return L("Nagad • অগ্রিম", "Nagad • Advance");
    if (m === "ROCKET") return L("Rocket • অগ্রিম", "Rocket • Advance");
    if (m === "SSLCOMMERZ") return L("SSLCommerz • অগ্রিম", "SSLCommerz • Advance");
    return o.paymentMethod;
  };

  const trxLabel = (o: Order) => {
    const m = String(o.paymentMethod || "").toUpperCase();
    if (m === "FREE") return L("TrxID নেই - ফ্রি", "No TrxID - FREE");
    if (m === "COD") return L("TrxID নেই - ডেলিভারিতে পেমেন্ট", "No TrxID - Pay on Delivery");
    return "TrxID: " + (o.transactionId || "-");
  };

  const statusLabel = (s: string) => {
    if (s === "ALL") return L("সব", "ALL");
    if (s === "PENDING") return L("পেন্ডিং", "PENDING");
    if (s === "PAID") return L("পেইড", "PAID");
    if (s === "SHIPPED") return L("পাঠানো হয়েছে", "SHIPPED");
    if (s === "DELIVERED") return L("ডেলিভারি হয়েছে", "DELIVERED");
    if (s === "CANCELLED") return L("বাতিল", "CANCELLED");
    return s;
  };

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [busy, setBusy] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    try {
      const data: any = await api("/admin/book-orders");
      const list = data.orders || data.bookOrders || data.data || (Array.isArray(data) ? data : []);
      setOrders(Array.isArray(list) ? list : []);
    } catch (e) {
      console.log("Admin orders fetch failed:", e);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function updateStatus(id: number, status: string) {
    if (!confirm(L(`অর্ডার #${id} কে ${statusLabel(status)} করবেন?`, `Change order #${id} to ${status}?`))) return;
    setBusy(id);
    try {
      await api(`/admin/book-orders/${id}`, {
        method: "PATCH",
        body: { status },
      });
      await load();
    } catch (e: any) {
      alert(e?.message || L("আপডেট ব্যর্থ হয়েছে", "Update failed"));
    } finally {
      setBusy(null);
    }
  }

  const shown = filter === "ALL" ? orders : orders.filter((o) => o.status === filter);
  const pendingCount = orders.filter((o) => o.status === "PENDING").length;

  return (
    <div className="min-h-screen bg-[#0B1220] text-white">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-black text-white">🧾 {L("বইয়ের অর্ডার রিকোয়েস্ট", "Book Order Requests")}</h1>
        <p className="mt-1 text-sm text-slate-400">
          {orders.length} {L("মোট রিকোয়েস্ট", "total requests")} • {pendingCount} {L("অনুমোদনের অপেক্ষায়", "pending approval")}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {["ALL", "PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold border ${filter === f ? "bg-[#2dd4bf] text-[#0B1220] border-[#2dd4bf]" : "bg-[#10263A] text-slate-300 border-teal-400/20 hover:border-teal-400/40"}`}
            >
              {statusLabel(f)} ({f === "ALL" ? orders.length : orders.filter((o) => o.status === f).length})
            </button>
          ))}
          <button onClick={load} className="rounded-full bg-[#10263A] border border-teal-400/20 px-4 py-1.5 text-xs font-bold text-slate-300">↻ {L("রিফ্রেশ", "Refresh")}</button>
        </div>

        {loading ? (
          <p className="mt-6 text-slate-400">{L("রিকোয়েস্ট লোড হচ্ছে...", "Loading requests...")}</p>
        ) : shown.length === 0 ? (
          <p className="mt-6 rounded-xl border border-teal-400/20 bg-[#10263A] p-8 text-center text-slate-400">{statusLabel(filter)} {L("তে কোনো রিকোয়েস্ট নেই", `No requests in ${filter}`)}</p>
        ) : (
          <div className="mt-5 space-y-4">
            {shown.map((o) => {
              const hasPhysical = (o.items || []).some((it) => it.type === "PHYSICAL");
              const hasPdf = (o.items || []).some((it) => it.type === "PDF");
              const isCod = String(o.paymentMethod || "").toUpperCase() === "COD";
              const isFree = String(o.paymentMethod || "").toUpperCase() === "FREE" || Number(o.total) === 0;
              return (
              <div key={o.id} className="rounded-xl border border-teal-400/20 bg-[#10263A] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-black text-white">{L("অর্ডার", "Order")} #{o.id} • {o.name}</p>
                    <p className="text-xs text-slate-400">📞 {o.phone} • {paymentLabel(o)} • {trxLabel(o)}</p>
                    <p className="text-xs text-slate-500">{new Date(o.createdAt).toLocaleString()}</p>
                    {o.address && <p className="mt-1 text-xs text-slate-300">📦 {L("ঠিকানা:", "Address:")} {o.address} {o.district ? `• ${o.district}` : ""}</p>}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {isFree && <span className="rounded-full bg-green-500/15 border border-green-500/30 px-2 py-0.5 text- font-bold text-green-300">{L("ফ্রি - Drive: দেখা + ডাউনলোড", "FREE - Drive: View + Download")}</span>}
                      {!isFree && hasPdf && <span className="rounded-full bg-orange-500/15 border border-orange-500/30 px-2 py-0.5 text- font-bold text-orange-300">{L("পেইড PDF - শুধু দেখা", "PAID PDF - View Only")}</span>}
                      {hasPhysical && <span className="rounded-full bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 text- font-bold text-blue-300">{L("ফিজিক্যাল - ডেলিভারি", "PHYSICAL - Delivery")}</span>}
                      {isCod && <span className="rounded-full bg-yellow-500/15 border border-yellow-500/30 px-2 py-0.5 text- font-bold text-yellow-300">COD - {L("ডেলিভারিতে নিন", "Collect")} ৳{o.total} {lang === "bn" ? "" : "on Delivery"}</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${o.status === "PENDING" ? "bg-yellow-500/15 text-yellow-300 border border-yellow-500/30" : o.status === "PAID" ? "bg-green-500/15 text-green-300 border border-green-500/30" : o.status === "CANCELLED" ? "bg-red-500/15 text-red-300 border border-red-500/30" : "bg-blue-500/15 text-blue-300 border border-blue-500/30"}`}>
                      {statusLabel(o.status)}
                    </span>
                    <p className="mt-2 font-black text-white">৳{o.total}</p>
                    {isFree && <p className="text- text-green-300">{L("পেমেন্ট লাগবে না", "No payment needed")}</p>}
                  </div>
                </div>

                <div className="mt-3 space-y-1 border-t border-white/5 pt-3">
                  {o.items?.map((it) => (
                    <p key={it.id} className="text-sm text-slate-300">
                      • {it.book?.title || `${L("বই", "Book")} #${it.bookId}`} — {it.type}
                      {it.book?.system === "FREE" && it.type === "PDF" ? L(" (ফ্রি - দেখা + ডাউনলোড)", " (FREE - View + Download)") : it.type === "PDF" ? L(" (পেইড - শুধু দেখা)", " (PAID - View Only)") : ""}
                      {it.qty && it.qty > 1 ? ` × ${it.qty}` : ""} • ৳{it.price}
                      {it.qty && it.qty > 1 ? ` = ৳${Number(it.price) * Number(it.qty)}` : ""}
                    </p>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {o.status === "PENDING" && !isCod && (
                    <>
                      <button disabled={busy === o.id} onClick={() => updateStatus(o.id, "PAID")} className="rounded-full bg-[#2dd4bf] px-4 py-1.5 text-xs font-bold text-[#0B1220] disabled:opacity-50">
                        ✅ {L("অনুমোদন / পেইড করুন", "Approve / Mark PAID")}
                      </button>
                      <button disabled={busy === o.id} onClick={() => updateStatus(o.id, "CANCELLED")} className="rounded-full bg-red-500/15 border border-red-500/30 px-4 py-1.5 text-xs font-bold text-red-300 disabled:opacity-50">
                        ❌ {L("প্রত্যাখ্যান / বাতিল", "Reject / Cancel")}
                      </button>
                    </>
                  )}
                  {o.status === "PENDING" && isCod && (
                    <>
                      <button disabled={busy === o.id} onClick={() => updateStatus(o.id, "SHIPPED")} className="rounded-full bg-blue-500 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50">
                        📦 {L("COD অর্ডার নিশ্চিত করুন → পাঠানো হয়েছে করুন", "Confirm COD Order → Mark SHIPPED")}
                      </button>
                      <button disabled={busy === o.id} onClick={() => updateStatus(o.id, "CANCELLED")} className="rounded-full bg-red-500/15 border border-red-500/30 px-4 py-1.5 text-xs font-bold text-red-300 disabled:opacity-50">
                        ❌ {L("প্রত্যাখ্যান / বাতিল", "Reject / Cancel")}
                      </button>
                    </>
                  )}
                  {o.status === "PAID" && hasPhysical && (
                    <button disabled={busy === o.id} onClick={() => updateStatus(o.id, "SHIPPED")} className="rounded-full bg-blue-500 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50">
                      📦 {L("পাঠানো হয়েছে করুন", "Mark SHIPPED")}
                    </button>
                  )}
                  {o.status === "PAID" && !hasPhysical && hasPdf && (
                    <span className="rounded-full bg-green-500/15 border border-green-500/30 px-4 py-1.5 text-xs font-bold text-green-300">
                      ✅ {L("PDF তৈরি - শিক্ষার্থী আমার লাইব্রেরিতে দেখতে পারবে", "PDF Ready - Student can View")}{isFree ? L(" + ডাউনলোড", " + Download") : L(" শুধু", " Only")}{lang === "bn" ? "" : " in My Library"}
                    </span>
                  )}
                  {o.status === "SHIPPED" && (
                    <button disabled={busy === o.id} onClick={() => updateStatus(o.id, "DELIVERED")} className="rounded-full bg-[#2dd4bf] px-4 py-1.5 text-xs font-bold text-[#0B1220] disabled:opacity-50">
                      ✅ {L("ডেলিভারি হয়েছে করুন", "Mark DELIVERED")} {isCod ? L("(ক্যাশ নিন)", "(Collect Cash)") : ""}
                    </button>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}