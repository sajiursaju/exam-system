"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useLang } from "@/lib/language-context";

type BookItem = {
  id: number;
  bookId: number;
  type: string;
  price: number;
  qty: number;
  viewToken: string | null;
  downloadToken: string | null;
  book: { id: number; title: string; author: string; system: string; coverImage: string; hasPdfFile: boolean };
};

type BookOrder = { id: number; total: number; paymentMethod: string; status: string; createdAt: string; items: BookItem[] };

export default function MyBooksPage() {
  const router = useRouter();
  const { t } = useLang();
  const [orders, setOrders] = useState<BookOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<any>("/book-orders/my")
      .then((d) => setOrders(d.orders || []))
      .catch((e: any) => setError(e.message || "Failed"))
      .finally(() => setLoading(false));
  }, []);

  const handleView = (item: BookItem) => {
    if (!item.viewToken) { alert(t("bookViewNotAvailable") || "View not available yet"); return; }
    // ✅ SECURE VIEWER - Never open /api/... directly
    router.push(`/student/books/view/${item.viewToken}`);
  };

  const handleDownload = (item: BookItem) => {
    if (item.book.system !== "FREE") { alert(t("bookPaidViewOnly") || "Paid PDF is View Only"); return; }
    if (!item.downloadToken) { alert(t("bookDownloadNotAvailable") || "Download not available"); return; }
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    window.open(`${apiUrl}/api/book-orders/download/${item.downloadToken}`, "_blank");
  };

  if (loading) return <div style={{ background: "#0B1220", minHeight: "100vh", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{t("loading") || "Loading..."}</div>;

  return (
    <div style={{ background: "#0B1220", minHeight: "100vh", color: "#fff", padding: "20px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>{t("myBooksTitle") || "My Books"}</h1>
        <p style={{ color: "#94a3b8", marginBottom: 24 }}>{t("myBooksSubtitle") || "Your purchased books"}</p>
        {error && <div style={{ background: "#7f1d1d", padding: 12, borderRadius: 10, marginBottom: 16 }}>{error}</div>}
        {orders.length === 0 && (
          <div style={{ background: "#10263A", padding: 40, borderRadius: 16, textAlign: "center" }}>
            <p>{t("myBooksEmpty") || "No books yet"}</p>
            <button onClick={() => router.push("/books")} style={{ marginTop: 16, background: "#2dd4bf", color: "#0B1220", border: "none", padding: "10px 22px", borderRadius: 10, fontWeight: 700, cursor: "pointer" }}>{t("browseBooks") || "Browse Books"}</button>
          </div>
        )}
        {orders.map((order) => (
          <div key={order.id} style={{ background: "#10263A", borderRadius: 16, padding: 18, marginBottom: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
              <div><div style={{ fontWeight: 700 }}>{t("orderId") || "Order"} #{order.id}</div><div style={{ color: "#94a3b8", fontSize: 13 }}>{new Date(order.createdAt).toLocaleDateString()} • {order.paymentMethod}</div></div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontWeight: 800 }}>৳{order.total}</span>
                <span style={{ padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700, background: order.status === "PAID" ? "#2dd4bf" : order.status === "PENDING" ? "#fef08a" : "#ef4444", color: "#0B1220" }}>{order.status}</span>
              </div>
            </div>
            {order.items.map((item) => {
              const isPaid = order.status === "PAID";
              const isFree = item.book.system === "FREE";
              const isPending = order.status === "PENDING";
              return (
                <div key={item.id} style={{ display: "flex", gap: 16, background: "#0B1220", padding: 14, borderRadius: 12, marginBottom: 12, flexWrap: "wrap", alignItems: "center" }}>
                  {item.book.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.book.coverImage} alt={item.book.title} style={{ width: 72, height: 100, objectFit: "cover", borderRadius: 8 }} />
                  ) : (
                    <div style={{ width: 72, height: 100, background: "#10263A", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>📚</div>
                  )}
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{item.book.title}</div>
                    <div style={{ color: "#94a3b8", fontSize: 13 }}>{item.book.author}</div>
                    <div style={{ marginTop: 6, display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ background: "#10263A", border: "1px solid #2dd4bf", padding: "3px 10px", borderRadius: 20, fontSize: 12 }}>{item.type}</span>
                      <span style={{ background: isFree ? "#2dd4bf" : "#fef08a", color: "#0B1220", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{isFree ? "FREE" : "PAID"}</span>
                      {item.type === "PDF" && !isFree && <span style={{ background: "#fef08a", color: "#000", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>🔒 {t("viewOnly") || "View Only"}</span>}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {isPending && <button disabled style={{ background: "#334155", color: "#94a3b8", border: "none", padding: "10px 18px", borderRadius: 10, fontWeight: 700 }}>🔒 {t("locked") || "Locked"}</button>}
                    {isPaid && item.type === "PDF" && <button onClick={() => handleView(item)} style={{ background: "#2dd4bf", color: "#0B1220", border: "none", padding: "10px 18px", borderRadius: 10, fontWeight: 700, cursor: "pointer" }}>👁 {t("viewBook") || "View"}</button>}
                    {isPaid && item.type === "PDF" && isFree && <button onClick={() => handleDownload(item)} style={{ background: "#fff", color: "#0B1220", border: "none", padding: "10px 18px", borderRadius: 10, fontWeight: 700, cursor: "pointer" }}>⬇ {t("downloadBook") || "Download"}</button>}
                    {isPaid && item.type === "PDF" && !isFree && <span style={{ background: "#1e293b", color: "#94a3b8", padding: "10px 14px", borderRadius: 10, fontSize: 13, fontWeight: 600 }}>🚫 {t("noDownload") || "No Download"}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}