"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export type PayMethod = "BKASH" | "NAGAD" | "ROCKET";

function isOn(v: any) {
  if (v === true || v === 1) return true;
  const s = String(v ?? "").trim().toLowerCase();
  return s === "on" || s === "true" || s === "enabled" || s === "1" || s === "yes";
}

export function usePaymentSettings() {
  const [bkashNumber, setBkashNumber] = useState("");
  const [nagadNumber, setNagadNumber] = useState("");
  const [rocketNumber, setRocketNumber] = useState("");
  const [bkashEnabled, setBkashEnabled] = useState(false);
  const [nagadEnabled, setNagadEnabled] = useState(false);
  const [rocketEnabled, setRocketEnabled] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [payment, setPayment] = useState<PayMethod>("BKASH");

  useEffect(() => {
    async function load() {
      try {
        const data: any = await api("/payments/settings");
        const obj: any = data?.settings || data?.data || data || {};
        const b = String(obj.bkash || obj.bkashNumber || "").trim();
        const n = String(obj.nagad || obj.nagadNumber || "").trim();
        const r = String(obj.rocket || obj.rocketNumber || "").trim();
        const bOn = obj.bkashEnabled ?? obj.bkash_enabled ?? obj.enableBkash ?? obj.bkashOn ?? obj.bkash_status;
        const nOn = obj.nagadEnabled ?? obj.nagad_enabled ?? obj.enableNagad ?? obj.nagadOn ?? obj.nagad_status;
        const rOn = obj.rocketEnabled ?? obj.rocket_enabled ?? obj.enableRocket ?? obj.rocketOn ?? obj.rocket_status;
        const bEnabled = bOn === undefined ? !!b : isOn(bOn);
        const nEnabled = nOn === undefined ? !!n : isOn(nOn);
        const rEnabled = rOn === undefined ? !!r : isOn(rOn);
        if (b) setBkashNumber(b);
        if (n) setNagadNumber(n);
        if (r) setRocketNumber(r);
        setBkashEnabled(bEnabled && !!b);
        setNagadEnabled(nEnabled && !!n);
        setRocketEnabled(rEnabled && !!r);
        setPayment((prev) => {
          if (prev === "BKASH" && !bEnabled) return nEnabled ? "NAGAD" : rEnabled ? "ROCKET" : "BKASH";
          if (prev === "NAGAD" && !nEnabled) return rEnabled ? "ROCKET" : bEnabled ? "BKASH" : "NAGAD";
          if (prev === "ROCKET" && !rEnabled) return bEnabled ? "BKASH" : nEnabled ? "NAGAD" : "ROCKET";
          return prev;
        });
      } catch {}
      setSettingsLoaded(true);
    }
    load();
  }, []);

  const activeNumber = payment === "BKASH" ? (bkashEnabled ? bkashNumber : "") : payment === "NAGAD" ? (nagadEnabled ? nagadNumber : "") : payment === "ROCKET" ? (rocketEnabled ? rocketNumber : "") : "";
  const activeLabel = payment === "BKASH" ? "bKash" : payment === "NAGAD" ? "Nagad" : "Rocket";
  const activeEnabled = payment === "BKASH" ? bkashEnabled : payment === "NAGAD" ? nagadEnabled : rocketEnabled;

  return { payment, setPayment, bkashEnabled, nagadEnabled, rocketEnabled, settingsLoaded, activeNumber, activeLabel, activeEnabled };
}

export default function PaymentBox({ total, payment, setPayment, bkashEnabled, nagadEnabled, rocketEnabled, settingsLoaded, activeNumber, activeLabel, activeEnabled, trxId, setTrxId }: any) {
  const [copied, setCopied] = useState("");
  function copyNumber(num: string, label: string) {
    if (!num) return;
    navigator.clipboard?.writeText(num);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  }

  return (
    <div>
      <p className="text-sm font-bold text-slate-200">Payment Method</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {(["BKASH", "NAGAD", "ROCKET"] as const).map((m) => {
          const isVisible = m === "BKASH" ? bkashEnabled : m === "NAGAD" ? nagadEnabled : rocketEnabled;
          if (!settingsLoaded) return <button key={m} disabled className="rounded-lg border border-white/10 bg-[#0B1220] py-2 text-xs font-bold text-slate-500">...</button>;
          if (!isVisible) return null;
          return (
            <button key={m} onClick={() => setPayment(m)} className={`rounded-lg border py-2 text-xs font-bold ${payment === m ? "border-[#2dd4bf] bg-[#2dd4bf]/15 text-[#2dd4bf]" : "border-white/10 bg-[#0B1220] text-slate-400"}`}>
              {m === "ROCKET" ? "Rocket" : m}
            </button>
          );
        })}
      </div>
      {settingsLoaded && !bkashEnabled && !nagadEnabled && !rocketEnabled && (
        <p className="mt-2 text-xs text-amber-300">bKash / Nagad / Rocket are OFF in Admin Settings.</p>
      )}
      <div className="mt-4 rounded-lg border border-pink-500/20 bg-pink-500/10 p-3">
        {!settingsLoaded ? (
          <p className="text-xs text-slate-400">Loading payment number...</p>
        ) : activeNumber ? (
          <>
            <p className="text-xs text-pink-200">Send <b>৳{total}</b> to {activeLabel} number below, then enter TrxID:</p>
            <div className="mt-2 flex items-center justify-between rounded-lg bg-[#0B1220] px-3 py-2">
              <span className="text-lg font-black tracking-wider text-white">{activeNumber}</span>
              <button onClick={() => copyNumber(activeNumber, activeLabel)} className="rounded-full bg-[#2dd4bf] px-3 py-1 text-xs font-bold text-[#0B1220]">{copied === activeLabel ? "✓ Copied" : "Copy"}</button>
            </div>
            <p className="mt-1 text-xs text-pink-300">Send Money (not Recharge) to this Personal number.</p>
          </>
        ) : (
          <p className="text-xs font-bold text-red-400">⚠ {activeLabel} is OFF in Admin Settings.</p>
        )}
      </div>
      <input value={trxId} onChange={(e) => setTrxId(e.target.value)} placeholder="Transaction ID (TrxID)" className="mt-3 w-full rounded-lg border border-white/10 bg-[#0B1220] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#2dd4bf]" />
    </div>
  );
}