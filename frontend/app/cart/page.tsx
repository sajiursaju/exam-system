"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

type CartItem = {
  id: any;
  slug?: any;
  title: string;
  author?: string;
  price: number;
  type: string;
  category?: string;
  cover?: string;
  image?: string;
  coverUrl?: string;
  pages?: number;
  qty: number;
};

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<"BKASH" | "NAGAD" | "CASH">("BKASH");
  const [trxId, setTrxId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState("");

  const [bkashNumber, setBkashNumber] = useState("");
  const [nagadNumber, setNagadNumber] = useState("");
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("cart") || "[]");
      setCart(Array.isArray(saved) ? saved : []);
    } catch { setCart([]); }
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const data: any = await api("/payments/settings");
      const obj: any = data?.settings || data?.data || data || {};
      const b = String(obj.bkash || "").trim();
      const n = String(obj.nagad || "").trim();
      if (b) setBkashNumber(b);
      if (n) setNagadNumber(n);
    } catch (e) {
      console.log("Settings fetch failed:", e);
    } finally {
      setSettingsLoaded(true);
    }
  }

  function saveCart(next: CartItem[]) {
    setCart(next);
    localStorage.setItem("cart", JSON.stringify(next));
    window.dispatchEvent(new Event("cart-updated"));
  }

  function changeQty(id: any, type: string, delta: number) {
    const next = cart.map((it) => {
      if (String(it.id) === String(id) && it.type === type) {
        if (it.type === "PDF") return it;
        return { ...it, qty: Math.max(1, it.qty + delta) };
      }
      return it;
    });
    saveCart(next);
  }

  function removeItem(id: any, type: string) {
    saveCart(cart.filter((it) => !(String(it.id) === String(id) && it.type === type)));
  }

  function copyNumber(num: string, label: string) {
    if (!num) return;
    navigator.clipboard?.writeText(num);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  }

  const total = cart.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 1), 0);
  const hasPhysical = cart.some((it) => it.type === "PHYSICAL");
  const activeNumber = payment === "BKASH" ? bkashNumber : payment === "NAGAD" ? nagadNumber : "";
  const activeLabel = payment === "BKASH" ? "bKash" : payment === "NAGAD" ? "Nagad" : "";

  async function checkout() {
    setError("");
    if (cart.length === 0) { setError("Cart is empty."); return; }
    if (!name.trim()) { setError("Please enter your name."); return; }
    if (!phone.trim()) { setError("Please enter phone number."); return; }
    if (hasPhysical && !address.trim()) { setError("Please enter delivery address for Physical book."); return; }
    if (payment !== "CASH" && !trxId.trim()) { setError("Please enter Transaction ID (TrxID)."); return; }
    setLoading(true);
    try {
      await api("/book-orders", {
        method: "POST",
        body: {
          items: cart.map((it) => ({
            bookId: Number((it as any).bookId || it.id),
            type: it.type,
            qty: it.type === "PDF" ? 1 : Number(it.qty || 1),
          })),
          name: name.trim(),
          phone: phone.trim(),
          address: hasPhysical ? address.trim() : "PDF - No delivery",
          paymentMethod: payment,
          trxId: payment === "CASH" ? "CASH" : trxId.trim(),
          total,
        },
      });
      setSuccess("Order placed! Admin will verify your payment. PDF will appear in My Books after approval.");
      saveCart([]);
      setTrxId("");
    } catch (e: any) {
      setError(e?.message || "Checkout failed.");
    } finally { setLoading(false); }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-black">🛒 My Cart ({cart.length})</h1>
      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>}

      <div className="mt-5 grid gap-5 md:grid-cols-5">
        <div className="md:col-span-3 space-y-4">
          {cart.length === 0 && (
            <div className="rounded-xl border bg-white p-8 text-center text-slate-500">Cart is empty. <button onClick={() => router.push("/books")} className="font-bold text-teal-700">Browse Books</button></div>
          )}
          {cart.map((it, i) => (
            <div key={`${it.id}-${it.type}-${i}`} className="flex gap-4 rounded-xl border bg-white p-4">
              <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                {(it.cover || it.image || it.coverUrl) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.cover || it.image || it.coverUrl} alt={it.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-3xl">📚</div>
                )}
              </div>
              <div className="flex-1">
                <p className="font-bold">{it.title}</p>
                <p className="text-xs text-slate-500">{it.type} • Digital • {it.category || ""}</p>
                <p className="mt-1 text-sm font-black">৳{Number(it.price) * Number(it.qty)} {it.type === "PDF" ? "(Fixed Qty 1)" : ""}</p>
                <div className="mt-2 flex items-center gap-3">
                  {it.type === "PDF" ? (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">Qty: 1 (PDF)</span>
                  ) : (
                    <span className="flex items-center gap-2 rounded-full bg-slate-100 px-2 py-1">
                      <button onClick={() => changeQty(it.id, it.type, -1)} className="px-2 font-bold">-</button>
                      <span className="text-xs font-bold">{it.qty}</span>
                      <button onClick={() => changeQty(it.id, it.type, 1)} className="px-2 font-bold">+</button>
                    </span>
                  )}
                  <button onClick={() => removeItem(it.id, it.type)} className="text-xs font-bold text-red-600">Remove</button>
                </div>
              </div>
            </div>
          ))}
          {cart.length > 0 && <button onClick={() => saveCart([])} className="text-sm font-bold text-red-600">Clear Cart</button>}
          {cart.length > 0 && (
            <div className="rounded-xl border bg-green-50 p-4">
              {hasPhysical ? (
                <p className="text-sm font-bold text-green-800">📦 Physical Order - Delivery address needed.</p>
              ) : (
                <p className="text-sm font-bold text-green-800">✅ PDF Order - No delivery address needed. PDF will be available in My Books after payment.</p>
              )}
              {hasPhysical && (
                <div className="mt-3">
                  <label className="text-sm font-bold">Delivery Address *</label>
                  <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Where do you want this?" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none" />
                </div>
              )}
              <div className="mt-3">
                <label className="text-sm font-bold">Full Name *</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none" />
              </div>
              <div className="mt-3">
                <label className="text-sm font-bold">Phone Number *</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none" />
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-2">
          <div className="rounded-xl border bg-white p-5">
            <h2 className="font-black">Order Summary</h2>
            <div className="mt-3 flex justify-between text-sm"><span>Items</span><span>{cart.length}</span></div>
            <div className="mt-1 flex justify-between font-black"><span>Total</span><span>৳{total}</span></div>

            <p className="mt-4 text-sm font-bold">Payment Method</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["BKASH", "NAGAD", "CASH"] as const).map((m) => (
                <button key={m} onClick={() => setPayment(m)} className={`rounded-lg border py-2 text-xs font-bold ${payment === m ? "border-teal-700 bg-teal-50 text-teal-800" : "bg-white text-slate-600"}`}>
                  {m === "CASH" ? "Cash" : m}
                </button>
              ))}
            </div>

            {payment !== "CASH" && (
              <div className="mt-4 rounded-lg bg-pink-50 p-3">
                {!settingsLoaded ? (
                  <p className="text-xs text-slate-500">Loading payment number...</p>
                ) : activeNumber ? (
                  <>
                    <p className="text-xs text-pink-800">Send <b>৳{total}</b> to {activeLabel} number below, then enter TrxID:</p>
                    <div className="mt-2 flex items-center justify-between rounded-lg bg-white px-3 py-2">
                      <span className="text-lg font-black tracking-wider">{activeNumber}</span>
                      <button onClick={() => copyNumber(activeNumber, activeLabel)} className="rounded-full bg-teal-800 px-3 py-1 text-xs font-bold text-white">
                        {copied === activeLabel ? "✓ Copied" : "Copy"}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-pink-700">Send Money (not Recharge) to this Personal number.</p>
                  </>
                ) : (
                  <p className="text-xs font-bold text-red-600">⚠️ {activeLabel} number Not set in Admin Settings. Go to Admin → Settings → Payment → Save bKash / Nagad number.</p>
                )}
              </div>
            )}
            {payment === "CASH" && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">Cash on Delivery - Pay when Physical book arrives.</p>}

            {payment !== "CASH" && (
              <input value={trxId} onChange={(e) => setTrxId(e.target.value)} placeholder="Transaction ID (TrxID)" className="mt-3 w-full rounded-lg border px-3 py-2 text-sm outline-none" />
            )}

            <button onClick={checkout} disabled={loading} className="mt-4 w-full rounded-full bg-teal-800 py-2.5 text-sm font-bold text-white disabled:opacity-60">
              {loading ? "Placing..." : `Checkout • ৳${total}`}
            </button>
            <button onClick={() => router.push("/books")} className="mt-2 w-full rounded-full border py-2.5 text-sm font-bold">Continue Shopping</button>
          </div>
        </div>
      </div>
    </div>
  );
}