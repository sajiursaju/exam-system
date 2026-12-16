"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { errMsg } from "@/lib/format";

const CATEGORIES = [
  "All",
  "Class 9-10",
  "HSC 11-12",
  "English (Basic to Advance)",
  "Admission",
  "Nursing",
  "Primary Teacher",
  "BCS",
  "Bank Job",
  "Niyogon",
  "All Job Preparation"
];

type ResultRow = {
  id: string;
  examTitle: string;
  targetExam: string;
  studentName: string;
  phone: string;
  score: number;
  total: number;
  createdAt: string;
};

export default function AdminResultsPage() {
  const [category, setCategory] = useState("All");
  const [rows, setRows] = useState<ResultRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        let q = "";
        if (category && category !== "All") {
          q = "?targetExam=" + encodeURIComponent(category);
        }
        const data = await api("/exams/results" + q);
        const list = data.results || data.data || [];
        setRows(list);
      } catch (e) {
        setError(errMsg(e));
      }
      setLoading(false);
    }
    load();
  }, [category]);

  return (
    <div style={{ background: "#0B1220", minHeight: "100vh", padding: 20 }}>
      <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 700 }}>Results - Category Wise</h1>
      <p style={{ color: "#94a3b8", marginTop: 4 }}>Sorted by targetExam as Category</p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        {CATEGORIES.map(function (c) {
          const active = category === c;
          return (
            <button
              key={c}
              onClick={function () { setCategory(c); }}
              style={{
                padding: "8px 14px",
                borderRadius: 20,
                border: "1px solid #1e293b",
                background: active ? "#2dd4bf" : "#10263A",
                color: active ? "#0B1220" : "#fff",
                fontWeight: active ? 700 : 400,
                cursor: "pointer"
              }}
            >
              {c}
            </button>
          );
        })}
      </div>

      <div style={{ background: "#10263A", borderRadius: 12, marginTop: 20, overflow: "hidden" }}>
        {loading && <p style={{ color: "#fff", padding: 20 }}>Loading...</p>}
        {!loading && error && <p style={{ color: "#f87171", padding: 20 }}>{error}</p>}
        {!loading && !error && rows.length === 0 && <p style={{ color: "#94a3b8", padding: 20 }}>No result found in this category.</p>}
        {!loading && !error && rows.length > 0 && (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#0B1220", color: "#94a3b8", textAlign: "left" }}>
                <th style={{ padding: 12 }}>Student</th>
                <th style={{ padding: 12 }}>Exam</th>
                <th style={{ padding: 12 }}>Category</th>
                <th style={{ padding: 12 }}>Score</th>
                <th style={{ padding: 12 }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(function (r) {
                return (
                  <tr key={r.id} style={{ borderTop: "1px solid #1e293b", color: "#fff" }}>
                    <td style={{ padding: 12 }}>{r.studentName}<br /><span style={{ color: "#94a3b8", fontSize: 12 }}>{r.phone}</span></td>
                    <td style={{ padding: 12 }}>{r.examTitle}</td>
                    <td style={{ padding: 12 }}>{r.targetExam}</td>
                    <td style={{ padding: 12, color: "#2dd4bf", fontWeight: 700 }}>{r.score} / {r.total}</td>
                    <td style={{ padding: 12, color: "#94a3b8" }}>{new Date(r.createdAt).toLocaleDateString("en-GB")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}