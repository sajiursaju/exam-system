"use client";
import { useEffect, useState } from "react";

type Order = {
  id: string;
  status: string;
  totalAmount: number;
  pdfPrice: number;
  physicalPrice: number;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  address: string;
  trackingId: string | null;
  courierName: string | null;
  createdAt: string;
  book: { title: string; author: string; coverImage: string | null };
  user: { name: string; email: string };
};

const API = "http://localhost:5000/api";
const FILTERS = ["ALL", "PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"];

export default function AdminBookOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [tracking, setTracking] = useState<{ [k: string]: string }>({});
  const [courier, setCourier] = useState<{ [k: string]: string }>({});

  async function load() {
    setLoading(true);
    const token = localStorage.getItem("adminToken") || localStorage.getItem("token") || "";
    const res = await fetch(API + "/admin/book-orders", {
      headers: { Authorization: "Bearer " + token },
    });
    const data = await res.json();
    const list = data.orders ? data.orders : data.bookOrders ? data.bookOrders : [];
    setOrders(list);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function updateStatus(id: string, status: string) {
    const token = localStorage.getItem("adminToken") || localStorage.getItem("token") || "";
    const body: any = { status };
    if (status === "SHIPPED") {
      body.trackingId = tracking[id] ? tracking[id] : "";
      body.courierName = courier[id] ? courier[id] : "";
    }
    const res = await fetch(API + "/admin/book-orders/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify(body),
    });
    if (res.ok) { alert("Order " + status); load(); }
    else { alert("Failed to update"); }
  }

  const shown = filter === "ALL" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: "0 auto" }}>
      <h1 style={{ fontSize: 26, fontWeight: 700 }}>Book Orders</h1>
      <p style={{ color: "#666" }}>{orders.length} total orders</p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "16px 0" }}>
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: "8px 16px", borderRadius: 999, border: "1px solid #ddd", background: filter === f ? "#0f766e" : "#fff", color: filter === f ? "#fff" : "#333", cursor: "pointer" }}>
            {f}
          </button>
        ))}
      </div>

      {loading ? <p>Loading...</p> : shown.length === 0 ? <p>No orders in {filter}</p> : null}

      {shown.map((o) => (
        <div key={o.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 16, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap" }}>
            <b>{o.book ? o.book.title : "Book"}</b>
            <span style={{ padding: "4px 12px", borderRadius: 999, background: o.status === "PAID" ? "#dcfce7" : o.status === "PENDING" ? "#fef9c3" : o.status === "CANCELLED" ? "#fee2e2" : "#e0f2fe", fontSize: 12, fontWeight: 600 }}>{o.status}</span>
          </div>
          <p style={{ color: "#666", fontSize: 14 }}>
            Buyer: {o.buyerName} | {o.buyerPhone} | {o.buyerEmail}<br />
            Address: {o.address}<br />
            Total: Tk {o.totalAmount} | Date: {new Date(o.createdAt).toLocaleString()}
          </p>
          {o.trackingId ? <p style={{ fontSize: 14 }}>Tracking: <b>{o.trackingId}</b> | Courier: {o.courierName}</p> : null}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
            {o.status === "PENDING" ? (
              <>
                <button onClick={() => updateStatus(o.id, "PAID")} style={{ padding: "8px 16px", borderRadius: 999, background: "#16a34a", color: "#fff", border: "none", cursor: "pointer" }}>Approve / Mark PAID</button>
                <button onClick={() => updateStatus(o.id, "CANCELLED")} style={{ padding: "8px 16px", borderRadius: 999, background: "#fff", border: "1px solid #fca5a5", cursor: "pointer" }}>Cancel</button>
              </>
            ) : null}
            {o.status === "PAID" ? (
              <>
                <input placeholder="Tracking ID" value={tracking[o.id] ? tracking[o.id] : ""} onChange={(e) => setTracking({ ...tracking, [o.id]: e.target.value })} style={{ padding: 8, borderRadius: 8, border: "1px solid #ddd" }} />
                <input placeholder="Courier Name" value={courier[o.id] ? courier[o.id] : ""} onChange={(e) => setCourier({ ...courier, [o.id]: e.target.value })} style={{ padding: 8, borderRadius: 8, border: "1px solid #ddd" }} />
                <button onClick={() => updateStatus(o.id, "SHIPPED")} style={{ padding: "8px 16px", borderRadius: 999, background: "#0f766e", color: "#fff", border: "none", cursor: "pointer" }}>Mark SHIPPED</button>
              </>
            ) : null}
            {o.status === "SHIPPED" ? (
              <button onClick={() => updateStatus(o.id, "DELIVERED")} style={{ padding: "8px 16px", borderRadius: 999, background: "#0f766e", color: "#fff", border: "none", cursor: "pointer" }}>Mark DELIVERED</button>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}