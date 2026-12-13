"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

type Item = {
  id: number;
  type: string;
  price: number;
  downloadToken?: string | null;
  book?: { id: number; title: string; author?: string; coverImage?: string };
};

type Order = {
  id: number;
  total: number;
  status: string;
  paymentMethod: string;
  transactionId?: string;
  createdAt: string;
  items: Item[];
};

export default function MyBooksPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data: any = await api("/book-orders/my");
        const list = data.orders || data.data || (Array.isArray(data) ? data : []);
        setOrders(Array.isArray(list) ? list : []);
      } catch (e) {
        console.log("My books fetch failed:", e);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function downloadUrl(token: string) {
    const isLocal = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
    const base = isLocal ? "http://localhost:5000/api" : (process.env.NEXT_PUBLIC_API_URL || "https://mrexammentormainul.com/api").replace(/\/$/, "");
    return `${base}/book-orders/download/${token}`;
  }

  const allItems = orders.flatMap((o) => o.items.map((it) => ({ ...it, orderStatus: o.status, orderId: o.id })));
  const pdfItems = allItems.filter((it) => it.type === "PDF");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-black">📚 My Books</h1>
      <p className="mt-1 text-sm text-slate-500">{orders.length} orders • {pdfItems.length} PDF books</p>

      {loading ? (
        <p className="mt-6">Loading your books...</p>
      ) : orders.length === 0 ? (
        <div className="mt-6 rounded-xl border bg-white p-8 text-center">
          <p className="text-slate-500">No books yet.</p>
          <Link href="/books" className="mt-3 inline-block font-bold text-teal-700">Browse Books →</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border bg-white p-5">
              <div className="flex flex-wrap justify-between gap-3">
                <p className="font-black">Order #{o.id}</p>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${o.status === "PAID" ? "bg-green-100 text-green-800" : o.status === "PENDING" ? "bg-yellow-100 text-yellow-800" : "bg-slate-100 text-slate-700"}`}>
                  {o.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">{new Date(o.createdAt).toLocaleString()} • {o.paymentMethod} • ৳{o.total}</p>

              <div className="mt-3 space-y-3">
                {o.items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3">
                    <div>
                      <p className="font-bold">{it.book?.title || `Book #${it.book?.id}`}</p>
                      <p className="text-xs text-slate-500">{it.type} • ৳{it.price}</p>
                      {o.status === "PENDING" && it.type === "PDF" && (
                        <p className="text-xs font-bold text-yellow-700">⏳ Waiting for admin approval - PDF will unlock after PAID</p>
                      )}
                    </div>
                    {it.type === "PDF" && o.status === "PAID" && it.downloadToken ? (
                      <a href={downloadUrl(it.downloadToken)} target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-teal-800 px-4 py-2 text-xs font-bold text-white">
                        ⬇ Download PDF
                      </a>
                    ) : it.type === "PDF" ? (
                      <span className="shrink-0 rounded-full bg-slate-200 px-4 py-2 text-xs font-bold text-slate-500">🔒 Locked</span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-blue-100 px-4 py-2 text-xs font-bold text-blue-800">📦 Physical - {o.status}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}