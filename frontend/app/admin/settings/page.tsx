"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useLang } from "@/lib/language-context";

const emptyForm: any = {
  bkash: "",
  nagad: "",
  rocket: "",
  bkash_enabled: true,
  nagad_enabled: true,
  rocket_enabled: true,
  exam_price: "99",
  free_trial_enabled: true,
  free_trial_days: "7",
  exam_offer_enabled: false,
  exam_offer_exam_ids: "",
  delivery_free: false,
  delivery_inside_dhaka: "60",
  delivery_outside_dhaka: "120",
  cash_on_delivery: true,
};

export default function AdminSettingsPage() {
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);
  const [form, setForm] = useState<any>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const data: any = await api("/payments/settings");
      const s = data?.settings || data || {};
      setForm({
        bkash: String(s.bkash || ""),
        nagad: String(s.nagad || ""),
        rocket: String(s.rocket || ""),
        bkash_enabled: String(s.bkash_enabled) !== "false",
        nagad_enabled: String(s.nagad_enabled) !== "false",
        rocket_enabled: String(s.rocket_enabled) !== "false",
        exam_price: String(s.exam_price ?? "99"),
        free_trial_enabled: String(s.free_trial_enabled) !== "false",
        free_trial_days: String(s.free_trial_days ?? "7"),
        exam_offer_enabled: String(s.exam_offer_enabled) === "true",
        exam_offer_exam_ids: String(s.exam_offer_exam_ids || ""),
        delivery_free: String(s.delivery_free) === "true",
        delivery_inside_dhaka: String(s.delivery_inside_dhaka ?? "60"),
        delivery_outside_dhaka: String(s.delivery_outside_dhaka ?? "120"),
        cash_on_delivery: String(s.cash_on_delivery) !== "false",
      });
    } catch (e: any) {
      setError(e?.message || L("সেটিংস লোড করা যায়নি", "Could not load settings"));
    } finally { setLoading(false); }
  }

  function setField(k: string, v: any) { setForm((p: any) => ({ ...p, [k]: v })); }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(""); setMessage("");
    try {
      const res: any = await api("/payments/settings", {
        method: "PUT",
        body: {
          bkash: String(form.bkash || "").trim(),
          nagad: String(form.nagad || "").trim(),
          rocket: String(form.rocket || "").trim(),
          bkash_enabled: !!form.bkash_enabled,
          nagad_enabled: !!form.nagad_enabled,
          rocket_enabled: !!form.rocket_enabled,
          exam_price: Number(form.exam_price) || 0,
          free_trial_enabled: !!form.free_trial_enabled,
          free_trial_days: Number(form.free_trial_days) || 7,
          exam_offer_enabled: !!form.exam_offer_enabled,
          exam_offer_exam_ids: String(form.exam_offer_exam_ids || ""),
          delivery_free: !!form.delivery_free,
          delivery_inside_dhaka: Number(form.delivery_inside_dhaka) || 0,
          delivery_outside_dhaka: Number(form.delivery_outside_dhaka) || 0,
          cash_on_delivery: !!form.cash_on_delivery,
        },
      });
      setMessage(L("সফলভাবে যোগ হয়েছে", "Successful added") + " - bKash: " + form.bkash + " | Nagad: " + form.nagad + " | Rocket: " + form.rocket);
      if (res?.settings) {
        setForm((p: any) => ({ ...p, bkash: String(res.settings.bkash || p.bkash), nagad: String(res.settings.nagad || p.nagad), rocket: String(res.settings.rocket || p.rocket) }));
      }
    } catch (err: any) {
      setError(err instanceof ApiError ? err.message : (err?.message || L("সেটিংস সেভ করা যায়নি", "Could not save settings")));
    } finally { setSaving(false); }
  }

  const input: React.CSSProperties = { width: "100%", padding: "10px 12px", fontSize: 14, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", color: "var(--fg)", outline: "none", boxSizing: "border-box" };
  const label: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 };
  const card: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 12, padding: 18 };

  if (loading) return <p style={{ color: "var(--muted)" }}>{L("সেটিংস লোড হচ্ছে...", "Loading settings...")}</p>;

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{L("সেটিংস", "Settings")}</h1>
      <p style={{ fontSize: 13, color: "var(--muted)", margin: "4px 0 16px" }}>{L("কার্ট + পরীক্ষা + চেকআউটে দেখানো পেমেন্ট নম্বর এখান থেকে আসে।", "Payment numbers shown in Cart + Exam + Checkout come from here.")}</p>

      {message && <div style={{ marginBottom: 12, padding: "10px 14px", background: "#dcfce7", color: "#166534", borderRadius: 8, fontSize: 13 }}>{message}</div>}
      {error && <div style={{ marginBottom: 12, padding: "10px 14px", background: "#fef2f2", color: "#b91c1c", borderRadius: 8, fontSize: 13 }}>{error}</div>}

      <form onSubmit={saveSettings} style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        <div style={card}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 14px" }}>💳 {L("পেমেন্ট", "Payment")} - bKash / Nagad / Rocket</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
            <div>
              <label style={label}>{L("bKash নম্বর", "bKash Number")} *</label>
              <input value={form.bkash} onChange={(e) => setField("bkash", e.target.value)} style={input} placeholder="01XXXXXXXXX" />
            </div>
            <div>
              <label style={label}>{L("Nagad নম্বর", "Nagad Number")} *</label>
              <input value={form.nagad} onChange={(e) => setField("nagad", e.target.value)} style={input} placeholder="01XXXXXXXXX" />
            </div>
            <div>
              <label style={label}>{L("Rocket নম্বর", "Rocket Number")} *</label>
              <input value={form.rocket} onChange={(e) => setField("rocket", e.target.value)} style={input} placeholder="01XXXXXXXXX" />
            </div>
            <div>
              <label style={label}>{L("bKash চালু", "bKash Enabled")}</label>
              <select value={form.bkash_enabled ? "true" : "false"} onChange={(e) => setField("bkash_enabled", e.target.value === "true")} style={input}>
                <option value="true">ON</option><option value="false">OFF</option>
              </select>
            </div>
            <div>
              <label style={label}>{L("Nagad চালু", "Nagad Enabled")}</label>
              <select value={form.nagad_enabled ? "true" : "false"} onChange={(e) => setField("nagad_enabled", e.target.value === "true")} style={input}>
                <option value="true">ON</option><option value="false">OFF</option>
              </select>
            </div>
            <div>
              <label style={label}>{L("Rocket চালু", "Rocket Enabled")}</label>
              <select value={form.rocket_enabled ? "true" : "false"} onChange={(e) => setField("rocket_enabled", e.target.value === "true")} style={input}>
                <option value="true">ON</option><option value="false">OFF</option>
              </select>
            </div>
          </div>
          <p style={{ fontSize: 12, color: "#666", margin: "10px 0 0" }}>{L("শিক্ষার্থী BKASH / NAGAD / ROCKET সিলেক্ট করলে কার্টে এই নম্বর দেখাবে। Send Money (Personal), Recharge নয়।", "This number will show in Cart when student selects BKASH / NAGAD / ROCKET. Send Money (Personal), not Recharge.")}</p>
        </div>

        <div style={card}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 14px" }}>📝 {L("পরীক্ষার দাম ও ট্রায়াল", "Exam Price & Trial")}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
            <div><label style={label}>{L("পরীক্ষার দাম (টাকা)", "Exam Price (Tk)")}</label><input type="number" min="0" value={form.exam_price} onChange={(e) => setField("exam_price", e.target.value)} style={input} /></div>
            <div><label style={label}>{L("ফ্রি ট্রায়াল চালু", "Free Trial Enabled")}</label><select value={form.free_trial_enabled ? "true" : "false"} onChange={(e) => setField("free_trial_enabled", e.target.value === "true")} style={input}><option value="true">ON</option><option value="false">OFF</option></select></div>
            <div><label style={label}>{L("ফ্রি ট্রায়ালের দিন", "Free Trial Days")}</label><input type="number" min="1" value={form.free_trial_days} onChange={(e) => setField("free_trial_days", e.target.value)} style={input} /></div>
            <div><label style={label}>{L("পরীক্ষার অফার চালু", "Exam Offer Enabled")}</label><select value={form.exam_offer_enabled ? "true" : "false"} onChange={(e) => setField("exam_offer_enabled", e.target.value === "true")} style={input}><option value="true">ON</option><option value="false">OFF</option></select></div>
          </div>
        </div>

        <div style={card}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 14px" }}>📦 {L("ডেলিভারি - ফিজিক্যাল বই", "Delivery - Physical Books")}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
            <div><label style={label}>{L("ডেলিভারি ফ্রি", "Delivery Free")}</label><select value={form.delivery_free ? "true" : "false"} onChange={(e) => setField("delivery_free", e.target.value === "true")} style={input}><option value="true">ON - {L("ফ্রি", "Free")}</option><option value="false">OFF</option></select></div>
            <div><label style={label}>{L("ঢাকার ভিতরে (টাকা)", "Inside Dhaka (Tk)")}</label><input type="number" min="0" value={form.delivery_inside_dhaka} onChange={(e) => setField("delivery_inside_dhaka", e.target.value)} style={input} /></div>
            <div><label style={label}>{L("ঢাকার বাইরে (টাকা)", "Outside Dhaka (Tk)")}</label><input type="number" min="0" value={form.delivery_outside_dhaka} onChange={(e) => setField("delivery_outside_dhaka", e.target.value)} style={input} /></div>
            <div><label style={label}>{L("ক্যাশ অন ডেলিভারি", "Cash on Delivery")}</label><select value={form.cash_on_delivery ? "true" : "false"} onChange={(e) => setField("cash_on_delivery", e.target.value === "true")} style={input}><option value="true">ON</option><option value="false">OFF</option></select></div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" disabled={saving} style={{ padding: "11px 24px", border: "none", borderRadius: 8, background: "var(--accent)", color: "#fff", fontWeight: 700, cursor: "pointer", opacity: saving ? 0.6 : 1 }}>
            {saving ? L("সেভ হচ্ছে...", "Saving...") : L("সেটিংস সেভ করুন", "Save Settings")}
          </button>
        </div>
      </form>
    </div>
  );
}