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

function isOn(v: any) {
  if (v === true || v === 1) return true;
  const s = String(v ?? "").trim().toLowerCase();
  return s === "on" || s === "true" || s === "enabled" || s === "1" || s === "yes";
}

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
  const [bkashEnabled, setBkashEnabled] = useState(false);
  const [nagadEnabled, setNagadEnabled] = useState(false);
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
      const b = String(obj.bkash || obj.bkashNumber || "").trim();
      const n = String(obj.nagad || obj.nagadNumber || "").trim();
      // Check ALL possible field names from backend
      const bOn = obj.bkashEnabled ?? obj.bkash_enabled ?? obj.enableBkash ?? obj.bkashOn ?? obj.bkash_status;
      const nOn = obj.nagadEnabled ?? obj.nagad_enabled ?? obj.enableNagad ?? obj.nagadOn ?? obj.nagad_status;

      // If backend does NOT send enabled field at all, treat number as ON (old behavior)
      // If backend sends OFF, then respect OFF
      const bEnabled = bOn === undefined ? !!b : isOn(bOn);
      const nEnabled = nOn === undefined ? !!n : isOn(nOn);

      if (b) setBkashNumber(b);
      if (n) setNagadNumber(n);
      setBkashEnabled(bEnabled && !!b);
      setNagadEnabled(nEnabled && !!n);

      // Auto-switch payment if current one is OFF
      if (payment === "BKASH" && !bEnabled) {
        if (nEnabled) setPayment("NAGAD");
        else setPayment("CASH");
      }
      if (payment === "NAGAD" && !nEnabled) {
        setPayment("CASH");
      }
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

  // Only show number if Enabled = ON
  const activeNumber = payment === "BKASH" ? (bkashEnabled ? bkashNumber : "") : payment === "NAGAD" ? (nagadEnabled ? nagadNumber : "") : "";
  const activeLabel = payment === "BKASH" ? "bKash" : payment === "NAGAD" ? "Nagad" : "";
  const activeEnabled = payment === "BKASH" ? bkashEnabled : payment === "NAGAD" ? nagadEnabled : true;

  const availablePayments = (["BKASH", "NAGAD", "CASH"] as const).filter((m) => {
    if (m === "BKASH") return bkashEnabled;
    if (m === "NAGAD") return nagadEnabled;
    return true;
  });

  async function checkout() {
    setError("");
    if (cart.length === 0) { setError("Cart is empty."); return; }
    if (!name.trim()) { setError("Please enter your name."); return; }
    if (!phone.trim()) { setError("Please enter phone number."); return; }
    if (hasPhysical && !address.trim()) { setError("Please enter delivery address for Physical book."); return; }
    if (payment !== "CASH" && !activeEnabled) { setError(`${activeLabel} is currently OFF. Please choose another payment.`); return; }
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

  const inputCls = "mt-1 w-full rounded-lg border border-white/10 bg-[#0B1220] px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#2dd4bf]";

  return (
    <div className="min-h-screen bg-[#0B1220] text-white">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-black">🛒 My Cart ({cart.length})</h1>
        {error && <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
        {success && <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{success}</div>}

        <div className="mt-5 grid gap-5 md:grid-cols-5">
          <div className="md:col-span-3 space-y-4">
            {cart.length === 0 && (
              <div className="rounded-xl border border-white/10 bg-[#10263A] p-8 text-center text-slate-400">Cart is empty. <button onClick={() => router.push("/books")} className="font-bold text-[#2dd4bf]">Browse Books</button></div>
            )}
            {cart.map((it, i) => (
              <div key={`${it.id}-${it.type}-${i}`} className="flex gap-4 rounded-xl border border-white/10 bg-[#10263A] p-4">
                <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#0B1220]">
                  {(it.cover || it.image || it.coverUrl) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.cover || it.image || it.coverUrl} alt={it.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-3xl">📚</div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-white">{it.title}</p>
                  <p className="text-xs text-slate-400">{it.type} • Digital • {it.category || ""}</p>
                  <p className="mt-1 text-sm font-black text-[#2dd4bf]">৳{Number(it.price) * Number(it.qty)} {it.type === "PDF" ? "(Fixed Qty 1)" : ""}</p>
                  <div className="mt-2 flex items-center gap-3">
                    {it.type === "PDF" ? (
                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-200">Qty: 1 (PDF)</span>
                    ) : (
                      <span className="flex items-center gap-2 rounded-full bg-white/10 px-2 py-1">
                        <button onClick={() => changeQty(it.id, it.type, -1)} className="px-2 font-bold text-white">-</button>
                        <span className="text-xs font-bold text-white">{it.qty}</span>
                        <button onClick={() => changeQty(it.id, it.type, 1)} className="px-2 font-bold text-white">+</button>
                      </span>
                    )}
                    <button onClick={() => removeItem(it.id, it.type)} className="text-xs font-bold text-red-400">Remove</button>
                  </div>
                </div>
              </div>
            ))}
            {cart.length > 0 && <button onClick={() => saveCart([])} className="text-sm font-bold text-red-400">Clear Cart</button>}
            {cart.length > 0 && (
              <div className="rounded-xl border border-emerald-500/20 bg-[#10263A] p-4">
                {hasPhysical ? (
                  <p className="text-sm font-bold text-emerald-300">📦 Physical Order - Delivery address needed.</p>
                ) : (
                  <p className="text-sm font-bold text-emerald-300">✅ PDF Order - No delivery address needed. PDF will be available in My Books after payment.</p>
                )}
                {hasPhysical && (
                  <div className="mt-3">
                    <label className="text-sm font-bold text-slate-200">Delivery Address *</label>
                    <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Where do you want this?" className={inputCls} />
                  </div>
                )}
                <div className="mt-3">
                  <label className="text-sm font-bold text-slate-200">Full Name *</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className={inputCls} />
                </div>
                <div className="mt-3">
                  <label className="text-sm font-bold text-slate-200">Phone Number *</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" className={inputCls} />
                </div>
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <div className="rounded-xl border border-white/10 bg-[#10263A] p-5">
              <h2 className="font-black text-white">Order Summary</h2>
              <div className="mt-3 flex justify-between text-sm text-slate-300"><span>Items</span><span className="text-white">{cart.length}</span></div>
              <div className="mt-1 flex justify-between font-black text-white"><span>Total</span><span className="text-[#2dd4bf]">৳{total}</span></div>

              <p className="mt-4 text-sm font-bold text-slate-200">Payment Method</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(["BKASH", "NAGAD", "CASH"] as const).map((m) => {
                  const isVisible = m === "CASH" || (m === "BKASH" ? bkashEnabled : nagadEnabled);
                  if (!settingsLoaded) return <button key={m} disabled className="rounded-lg border border-white/10 bg-[#0B1220] py-2 text-xs font-bold text-slate-500">...</button>;
                  if (!isVisible) return null;
                  return (
                    <button key={m} onClick={() => setPayment(m)} className={`rounded-lg border py-2 text-xs font-bold ${payment === m ? "border-[#2dd4bf] bg-[#2dd4bf]/15 text-[#2dd4bf]" : "border-white/10 bg-[#0B1220] text-slate-400"}`}>
                      {m === "CASH" ? "Cash" : m}
                    </button>
                  );
                })}
              </div>
              {settingsLoaded && !bkashEnabled && !nagadEnabled && (
                <p className="mt-2 text-xs text-amber-300">bKash / Nagad are OFF in Admin Settings. Only Cash available.</p>
              )}

              {payment !== "CASH" && (
                <div className="mt-4 rounded-lg border border-pink-500/20 bg-pink-500/10 p-3">
                  {!settingsLoaded ? (
                    <p className="text-xs text-slate-400">Loading payment number...</p>
                  ) : activeNumber ? (
                    <>
                      <p className="text-xs text-pink-200">Send <b>৳{total}</b> to {activeLabel} number below, then enter TrxID:</p>
                      <div className="mt-2 flex items-center justify-between rounded-lg bg-[#0B1220] px-3 py-2">
                        <span className="text-lg font-black tracking-wider text-white">{activeNumber}</span>
                        <button onClick={() => copyNumber(activeNumber, activeLabel)} className="rounded-full bg-[#2dd4bf] px-3 py-1 text-xs font-bold text-[#0B1220]">
                          {copied === activeLabel ? "✓ Copied" : "Copy"}
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-pink-300">Send Money (not Recharge) to this Personal number.</p>
                    </>
                  ) : (
                    <p className="text-xs font-bold text-red-400">⚠ {activeLabel} is OFF in Admin Settings. Please choose another payment.</p>
                  )}
                </div>
              )}
              {payment === "CASH" && <p className="mt-3 rounded-lg bg-white/5 p-3 text-xs text-slate-400">Cash on Delivery - Pay when Physical book arrives.</p>}

              {payment !== "CASH" && (
                <input value={trxId} onChange={(e) => setTrxId(e.target.value)} placeholder="Transaction ID (TrxID)" className={`${inputCls} mt-3`} />
              )}

              <button onClick={checkout} disabled={loading} className="mt-4 w-full rounded-full bg-[#2dd4bf] py-2.5 text-sm font-bold text-[#0B1220] disabled:opacity-60">
                {loading ? "Placing..." : `Checkout • ৳${total}`}
              </button>
              <button onClick={() => router.push("/books")} className="mt-2 w-full rounded-full border border-white/15 bg-transparent py-2.5 text-sm font-bold text-white">Continue Shopping</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}