
"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";
import JitsiRoom from "@/components/JitsiRoom";

const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

type UserRole = "ADMIN" | "STUDENT" | "TEACHER";

interface AuthUser {
  id?: number;
  name?: string;
  email?: string;
  role?: UserRole;
}

export default function LiveRoomPage() {
  const params = useParams();
  const router = useRouter();

  const roomId = params.roomId as string;

  const [userName, setUserName] = useState("");
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [joined, setJoined] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchMe() {
      if (!API) {
        setError("API configuration is missing. Please contact the administrator.");
        setLoading(false);
        return;
      }

      try {
        // Use the existing authenticated endpoint for every account type.
        const res = await axios.get(`${API}/auth/me`, {
          withCredentials: true,
        });

        // Supports common response formats:
        // { user: {...} }, { account: {...} }, or { ...user }
        const account: AuthUser =
          res.data?.user ||
          res.data?.account ||
          res.data;

        const role = account?.role;

        if (
          role !== "ADMIN" &&
          role !== "TEACHER" &&
          role !== "STUDENT"
        ) {
          throw new Error("Unsupported account role.");
        }

        const name =
          account?.name ||
          account?.email ||
          "Classroom User";

        if (!cancelled) {
          setUserName(name);
          setUserRole(role);
          setError("");
        }
      } catch (err) {
        console.error("Live room authentication failed:", err);

        if (!cancelled) {
          setError(
            "Your session is invalid or expired. Please log in with your active account."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchMe();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleClose() {
    if (userRole === "ADMIN" || userRole === "TEACHER") {
      router.push("/admin/dashboard");
    } else {
      router.push("/dashboard");
    }
  }

  if (!roomId || typeof roomId !== "string") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900 p-6 text-red-400">
        Invalid classroom link.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400" />
          <p className="mt-4 text-sm text-gray-300">
            Verifying your account...
          </p>
        </div>
      </div>
    );
  }

  if (error || !userRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900 p-6 text-white">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-gray-800 p-8 text-center">
          <div className="mb-4 text-4xl">🔒</div>

          <h1 className="text-xl font-bold">
            Classroom Access Denied
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-400">
            {error || "Your account could not be verified."}
          </p>

          <button
            type="button"
            onClick={() => router.push("/admin-login")}
            className="mt-6 rounded-lg bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Go to Login
          </button>

          <button
            type="button"
            onClick={() => router.back()}
            className="ml-2 rounded-lg border border-white/10 px-6 py-3 text-sm font-semibold hover:bg-white/5"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const isTeacherOrAdmin =
    userRole === "ADMIN" || userRole === "TEACHER";

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="mx-auto max-w-6xl">
        {!joined ? (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h1 className="text-xl font-bold text-white">
                MentorMainul Live Class
              </h1>

              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
              >
                Leave Class
              </button>
            </div>

            <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-xl bg-gray-800 text-white">
              <p className="text-lg">
                You are about to join as:
              </p>

              <p className="text-2xl font-bold text-green-400">
                {userName}
              </p>

              <span className="rounded-full bg-cyan-500/10 px-4 py-1 text-xs font-semibold text-cyan-400">
                {userRole}
              </span>

              <button
                type="button"
                onClick={() => setJoined(true)}
                className="rounded-lg bg-green-600 px-8 py-3 text-lg font-semibold hover:bg-green-700"
              >
                Join Now
              </button>
            </div>
          </>
        ) : (
          <JitsiRoom
            roomName={roomId}
            displayName={userName}
            isTeacher={isTeacherOrAdmin}
            onClose={handleClose}
          />
        )}
      </div>
    </div>
  );
}
