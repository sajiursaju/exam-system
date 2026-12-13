"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type OrderItem = {
  id: number;
  bookId: number;
  type: string;
  price: number;
  book?: { id: number; title: string; coverImage?: string };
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
  transactionId?: string;
  createdAt: string;
  items: OrderItem[];
  student?: { name: string; email: string };
};

export default function AdminBookOrders() {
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
    if (!confirm(`Change order #${id} to ${status}?`)) return;
    setBusy(id);
    try {
      await api(`/admin/book-orders/${id}`, {
        method: "PATCH",
        body: { status },
      });
      await load();
    } catch (e: any) {
      alert(e?.message || "Update failed");
    } finally {
      setBusy(null);
    }
  }

  const shown = filter === "ALL" ? orders : orders.filter((o) => o.status === filter);
  const pendingCount = orders.filter((o) => o.status === "PENDING").length;

  return (
    <div className="min-h-screen bg-[#0B1220] text-white">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-black text-white">🧾 Book Order Requests</h1>
        <p className="mt-1 text-sm text-slate-400">
          {orders.length} total requests • {pendingCount} pending approval
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {["ALL", "PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold border ${filter === f ? "bg-[#2dd4bf] text-[#0B1220] border-[#2dd4bf]" : "bg-[#10263A] text-slate-300 border-teal-400/20 hover:border-teal-400/40"}`}
            >
              {f} ({f === "ALL" ? orders.length : orders.filter((o) => o.status === f).length})
            </button>
          ))}
          <button onClick={load} className="rounded-full bg-[#10263A] border border-teal-400/20 px-4 py-1.5 text-xs font-bold text-slate-300">↻ Refresh</button>
        </div>

        {loading ? (
          <p className="mt-6 text-slate-400">Loading requests...</p>
        ) : shown.length === 0 ? (
          <p className="mt-6 rounded-xl border border-teal-400/20 bg-[#10263A] p-8 text-center text-slate-400">No requests in {filter}</p>
        ) : (
          <div className="mt-5 space-y-4">
            {shown.map((o) => (
              <div key={o.id} className="rounded-xl border border-teal-400/20 bg-[#10263A] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-black text-white">Order #{o.id} • {o.name}</p>
                    <p className="text-xs text-slate-400">📞 {o.phone} • {o.paymentMethod} • TrxID: {o.transactionId || "-"}</p>
                    <p className="text-xs text-slate-500">{new Date(o.createdAt).toLocaleString()}</p>
                    {o.address && <p className="mt-1 text-xs text-slate-300">📦 Address: {o.address} {o.district ? `• ${o.district}` : ""}</p>}
                  </div>
                  <div className="text-right">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${o.status === "PENDING" ? "bg-yellow-500/15 text-yellow-300 border border-yellow-500/30" : o.status === "PAID" ? "bg-green-500/15 text-green-300 border border-green-500/30" : o.status === "CANCELLED" ? "bg-red-500/15 text-red-300 border border-red-500/30" : "bg-blue-500/15 text-blue-300 border border-blue-500/30"}`}>
                      {o.status}
                    </span>
                    <p className="mt-2 font-black text-white">৳{o.total}</p>
                  </div>
                </div>

                <div className="mt-3 space-y-1 border-t border-white/5 pt-3">
                  {o.items?.map((it) => (
                    <p key={it.id} className="text-sm text-slate-300">
                      • {it.book?.title || `Book #${it.bookId}`} — {it.type} • ৳{it.price}
                    </p>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {o.status === "PENDING" && (
                    <>
                      <button disabled={busy === o.id} onClick={() => updateStatus(o.id, "PAID")} className="rounded-full bg-[#2dd4bf] px-4 py-1.5 text-xs font-bold text-[#0B1220] disabled:opacity-50">
                        ✅ Approve / Mark PAID
                      </button>
                      <button disabled={busy === o.id} onClick={() => updateStatus(o.id, "CANCELLED")} className="rounded-full bg-red-500/15 border border-red-500/30 px-4 py-1.5 text-xs font-bold text-red-300 disabled:opacity-50">
                        ❌ Reject / Cancel
                      </button>
                    </>
                  )}
                  {o.status === "PAID" && (
                    <button disabled={busy === o.id} onClick={() => updateStatus(o.id, "SHIPPED")} className="rounded-full bg-blue-500 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50">
                      📦 Mark SHIPPED
                    </button>
                  )}
                  {o.status === "SHIPPED" && (
                    <button disabled={busy === o.id} onClick={() => updateStatus(o.id, "DELIVERED")} className="rounded-full bg-[#2dd4bf] px-4 py-1.5 text-xs font-bold text-[#0B1220] disabled:opacity-50">
                      ✅ Mark DELIVERED
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}