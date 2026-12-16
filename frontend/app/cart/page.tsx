"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import PaymentBox, { usePaymentSettings } from "@/components/PaymentBox";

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
  system?: string;
};

function getToken(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("token") || localStorage.getItem("accessToken") || "";
}

// Read saved user from Sign Up / Login
function getSavedUser() {
  try {
    const raw = localStorage.getItem("user") || localStorage.getItem("currentUser") || localStorage.getItem("authUser") || "";
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [trxId, setTrxId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isCOD, setIsCOD] = useState(false);

  // ONE FILE - PaymentBox
  const pay = usePaymentSettings();
  const { payment, setPayment, activeEnabled, activeLabel, settingsLoaded, bkashEnabled, nagadEnabled, rocketEnabled } = pay;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("cart") || "[]");
      setCart(Array.isArray(saved) ? saved : []);
    } catch { setCart([]); }
    setIsLoggedIn(!!getToken());
    autoFillUser();
  }, []);

  // ✅ AUTO-FILL - Same as Checkout
  async function autoFillUser() {
    // 1. localStorage first - instant
    const saved = getSavedUser();
    if (saved) {
      if (saved.name) setName(saved.name);
      if (saved.phone || saved.phoneNumber || saved.mobile) setPhone(saved.phone || saved.phoneNumber || saved.mobile);
      if (saved.name || saved.phone) return;
    }
    // 2. Backend /auth/me - if localStorage empty
    try {
      const me: any = await api("/auth/me").catch(() => null);
      const u = me?.user || me?.data || me;
      if (u) {
        if (u.name) setName(u.name);
        if (u.phone || u.phoneNumber || u.mobile) setPhone(u.phone || u.phoneNumber || u.mobile);
      }
    } catch {}
  }

  function goToSignup() {
    try { localStorage.setItem("redirectAfterLogin", "/cart"); } catch {}
    router.push("/register");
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

  const total = cart.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 1), 0);
  const hasPhysical = cart.some((it) => it.type === "PHYSICAL");
  const isFree = cart.length > 0 && total === 0;
  const effectivePayment = isCOD ? "COD" : payment;

  async function checkout() {
    setError("");
    const token = getToken();
    if (!token) {
      setError("Buy korte hole age Student hisebe Sign Up / Login korte hobe!");
      setTimeout(() => goToSignup(), 800);
      return;
    }
    if (cart.length === 0) { setError("Cart is empty."); return; }
    if (!name.trim()) { setError("Please enter your name."); return; }
    if (!phone.trim() || String(phone).replace(/[^0-9]/g, "").length < 11) { setError("Please enter valid phone number (11 digits)."); return; }
    if (hasPhysical && !address.trim()) { setError("Please enter delivery address for Physical book."); return; }
    if (isCOD && !hasPhysical) { setError("Cash on Delivery is only for Physical books."); return; }
    if (!isFree) {
      if (!isCOD && !activeEnabled) { setError(`${activeLabel} is currently OFF. Please choose another payment.`); return; }
      if (!isCOD && !trxId.trim()) { setError("Please enter Transaction ID (TrxID)."); return; }
    }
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
          paymentMethod: isFree ? "FREE" : effectivePayment,
          trxId: isFree ? null : isCOD ? null : trxId.trim(),
          total,
        },
      });
      setSuccess(isFree ? "Free order placed! Go to My Books - PDF is ready instantly." : isCOD ? "COD Order placed! Pay cash when Physical book arrives." : "Order placed! Admin will verify your payment. PDF will appear in My Books after approval.");
      saveCart([]);
      setTrxId("");
      setTimeout(() => router.push("/student/my-books"), 2000);
    } catch (e: any) {
      const msg = e?.message || "Checkout failed.";
      if (msg.toLowerCase().includes("login") || msg.includes("401") || msg.includes("unauthorized") || msg.includes("authenticated")) {
        setError("Login required. Please Sign Up / Login as Student first.");
        setTimeout(() => goToSignup(), 800);
      } else {
        setError(msg);
      }
    } finally { setLoading(false); }
  }

  const inputCls = "mt-1 w-full rounded-lg border border-white/10 bg-[#0B1220] px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#2dd4bf]";

  return (
    <div className="min-h-screen bg-[#0B1220] text-white">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-black">🛒 My Cart ({cart.length})</h1>

        {!isLoggedIn && cart.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3">
            <p className="text-sm font-bold text-amber-200">🔒 Buy korte hole age Sign Up / Login korte hobe! Cart save thakbe.</p>
            <button onClick={goToSignup} className="rounded-full bg-[#2dd4bf] px-5 py-2 text-sm font-black text-[#0B1220]">Sign Up / Login →</button>
          </div>
        )}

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
                  <p className="text-xs text-slate-400">{it.type} • {it.type === "PDF" ? (Number(it.price) === 0 ? "FREE - Drive" : "PAID - Server") : "Physical - Delivery"} • {it.category || ""}</p>
                  <p className="mt-1 text-sm font-black text-[#2dd4bf]">{Number(it.price) === 0 ? "FREE" : `৳${Number(it.price) * Number(it.qty)}`} {it.type === "PDF" ? "(Fixed Qty 1)" : ""}</p>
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
                <p className="text-xs text-emerald-300">✓ Auto-filled from your account - you can change it</p>
                {hasPhysical ? (
                  <p className="mt-2 text-sm font-bold text-emerald-300">📦 Physical Order - Delivery address needed.</p>
                ) : (
                  <p className="mt-2 text-sm font-bold text-emerald-300">✅ PDF Order - No delivery address needed.</p>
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
              <div className="mt-1 flex justify-between font-black text-white"><span>Total</span><span className="text-[#2dd4bf]">{total === 0 ? "FREE" : `৳${total}`}</span></div>

              {isFree ? (
                <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <p className="text-sm font-bold text-emerald-300">🎁 FREE Book - No Payment Needed</p>
                  <p className="mt-1 text-xs text-emerald-200/80">No bKash / Nagad / Rocket number, no TrxID needed. Just enter name + phone and click Get Free Book.</p>
                </div>
              ) : (
                <>
                  {/* ONE FILE - PaymentBox for bKash / Nagad / Rocket */}
                  {!isCOD && <div className="mt-4"><PaymentBox total={total} trxId={trxId} setTrxId={setTrxId} {...pay} /></div>}

                  {/* COD - Only for Physical */}
                  {hasPhysical && (
                    <button onClick={() => setIsCOD(!isCOD)} className={`mt-3 w-full rounded-lg border py-2.5 text-xs font-bold ${isCOD ? "border-[#2dd4bf] bg-[#2dd4bf]/15 text-[#2dd4bf]" : "border-white/10 bg-[#0B1220] text-slate-400"}`}>
                      {isCOD ? "✓ COD Selected - Cash on Delivery" : "COD - Cash on Delivery"}
                    </button>
                  )}
                  {isCOD && (
                    <div className="mt-3 rounded-lg bg-white/5 p-3">
                      <p className="text-xs font-bold text-slate-200">Cash on Delivery - Pay ৳{total} when Physical book arrives.</p>
                      <p className="text-xs text-slate-400 mt-1">No TrxID needed.</p>
                    </div>
                  )}
                  {settingsLoaded && !bkashEnabled && !nagadEnabled && !rocketEnabled && hasPhysical && !isCOD && (
                    <p className="mt-2 text-xs text-amber-300">bKash / Nagad / Rocket are OFF. Only COD available.</p>
                  )}
                </>
              )}

              {!isLoggedIn ? (
                <button onClick={goToSignup} className="mt-4 w-full rounded-full bg-amber-400 py-2.5 text-sm font-black text-[#0B1220]">🔒 Sign Up / Login to Buy</button>
              ) : (
                <button onClick={checkout} disabled={loading} className="mt-4 w-full rounded-full bg-[#2dd4bf] py-2.5 text-sm font-bold text-[#0B1220] disabled:opacity-60">
                  {loading ? "Placing..." : isFree ? "🎁 Get Free Book • ৳0" : isCOD ? `Place COD Order • ৳${total}` : `Checkout • ৳${total}`}
                </button>
              )}
              <button onClick={() => router.push("/books")} className="mt-2 w-full rounded-full border border-white/15 bg-transparent py-2.5 text-sm font-bold text-white">Continue Shopping</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}