// frontend/app/dashboard/live-class/page.tsxmy results
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

const API = process.env.NEXT_PUBLIC_API_URL;

interface LiveClass {
  id: number;
  title: string;
  roomName: string;
  createdAt: string;
}

export default function StudentLiveClassPage() {
  const router = useRouter();
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchClasses() {
      try {
        const res = await axios.get(`${API}/api/live-class/active`, {
          withCredentials: true,
        });
        setClasses(res.data);
      } catch {
        setError("Failed to load live classes");
      } finally {
        setLoading(false);
      }
    }

    fetchClasses();
  }, []);

  function handleJoin(roomName: string) {
    router.push(`/live-room/${roomName}`);
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Live Classes</h1>

      {loading && <p className="text-gray-500">Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && classes.length === 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center text-gray-500">
          No live classes are running right now. Check back later.
        </div>
      )}

      <div className="flex flex-col gap-4">
        {classes.map((cls) => (
          <div
            key={cls.id}
            className="flex items-center justify-between bg-white border border-gray-200 rounded-xl shadow-sm p-5"
          >
            <div>
              <p className="font-semibold text-lg">{cls.title}</p>
              <p className="text-xs text-gray-400 mt-1">
                Started: {new Date(cls.createdAt).toLocaleString()}
              </p>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full inline-block mt-1">
                Live Now
              </span>
            </div>
            <button
              onClick={() => handleJoin(cls.roomName)}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold"
            >
              Join
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}