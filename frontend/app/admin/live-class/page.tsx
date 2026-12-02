// frontend/app/admin/live-class/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

const API = process.env.NEXT_PUBLIC_API_URL;

const CATEGORIES = [
  "SSC",
  "HSC",
  "Primary Teacher",
  "BCS",
  "Bank Job",
  "Niyogon",
  "English (Basic to Advance)",
  "Admission Preparation",
  "Nursing Preparation",
  "All Job Preparation",
  "Marine Engineering",
];

interface LiveClass {
  id: number;
  title: string;
  roomName: string;
  category: string;
  isActive: boolean;
  createdAt: string;
}

export default function AdminLiveClassPage() {
  const router = useRouter();
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchClasses() {
    try {
      const res = await axios.get(`${API}/live-class/all`, {
        withCredentials: true,
      });
      setClasses(res.data);
    } catch {
      setError("Failed to load classes");
    }
  }

  useEffect(() => {
    fetchClasses();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !category) {
      setError("Please fill in both title and category");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await axios.post(
        `${API}/live-class`,
        { title, category },
        { withCredentials: true }
      );
      setTitle("");
      setCategory("");
      fetchClasses();
    } catch {
      setError("Failed to create class");
    } finally {
      setLoading(false);
    }
  }

  async function handleClose(id: number) {
    try {
      await axios.patch(`${API}/live-class/${id}/close`, {}, {
        withCredentials: true,
      });
      fetchClasses();
    } catch {
      setError("Failed to close class");
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this class record?")) return;
    try {
      await axios.delete(`${API}/live-class/${id}`, {
        withCredentials: true,
      });
      fetchClasses();
    } catch {
      setError("Failed to delete class");
    }
  }

  function handleJoin(roomName: string) {
    router.push(`/live-room/${roomName}`);
  }

  function copyLink(roomName: string) {
    const link = `${window.location.origin}/live-room/${roomName}`;
    navigator.clipboard.writeText(link);
    alert("Room link copied to clipboard");
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Live Class Management</h1>

      <form onSubmit={handleCreate} className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">Start a New Live Class</h2>
        {error && <p className="text-red-500 mb-3 text-sm">{error}</p>}
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Class title (e.g. BCS English Live)"
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">-- Select Category --</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Room"}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">All Live Classes</h2>
        {classes.length === 0 && (
          <p className="text-gray-500 text-sm">No live classes yet.</p>
        )}
        <div className="flex flex-col gap-4">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between border border-gray-200 rounded-lg p-4 gap-3"
            >
              <div>
                <p className="font-semibold">{cls.title}</p>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full inline-block mt-1">
                  {cls.category}
                </span>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(cls.createdAt).toLocaleString()}
                </p>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full mt-1 inline-block ${
                    cls.isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {cls.isActive ? "Active" : "Closed"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {cls.isActive && (
                  <>
                    <button
                      onClick={() => handleJoin(cls.roomName)}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-lg text-sm"
                    >
                      Join
                    </button>
                    <button
                      onClick={() => copyLink(cls.roomName)}
                      className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-1.5 rounded-lg text-sm"
                    >
                      Copy Link
                    </button>
                    <button
                      onClick={() => handleClose(cls.id)}
                      className="bg-yellow-100 hover:bg-yellow-200 text-yellow-700 px-4 py-1.5 rounded-lg text-sm"
                    >
                      Close Room
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleDelete(cls.id)}
                  className="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-1.5 rounded-lg text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}