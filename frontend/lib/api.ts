// frontend/lib/api.ts
export class ApiError extends Error {
  status: number;
  data: any;

  constructor(status: number, message: string, data: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

type Options = { method?: string; body?: unknown; headers?: Record<string, string> };

function getToken(): string {
  if (typeof window === "undefined") return "";
  // 1. localStorage - your admin-login saves here
  const t1 = localStorage.getItem("token") || "";
  if (t1) return t1;
  const t2 = localStorage.getItem("accessToken") || "";
  if (t2) return t2;
  const t3 = localStorage.getItem("adminToken") || "";
  if (t3) return t3;
  // 2. Cookie - fallback if login saved cookie only
  const m = document.cookie.match(/(?:^|; )token=([^;]+)/);
  if (m) return decodeURIComponent(m[1]);
  const m2 = document.cookie.match(/(?:^|; )accessToken=([^;]+)/);
  if (m2) return decodeURIComponent(m2[1]);
  return "";
}

export async function api<T = any>(path: string, options: Options = {}): Promise<T> {
  const hasBody = options.body !== undefined;
  const isForm = typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers: Record<string, string> = {};
  if (hasBody && !isForm) headers["Content-Type"] = "application/json";

  // FIX: Always send token - JSON + FormData + GET all need it
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (options.headers) Object.assign(headers, options.headers);

  const res = await fetch(`/api${path}`, {
    method: options.method ?? (hasBody ? "POST" : "GET"),
    headers,
    body: hasBody ? (isForm ? (options.body as FormData) : JSON.stringify(options.body)) : undefined,
    credentials: "same-origin",
    cache: "no-store",
  });

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    // empty or non-JSON reply
  }

  if (!res.ok) {
    let message: string = data?.message ?? `Request failed (${res.status})`;
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      message = data.errors
        .map((e: { field?: string; message: string }) =>
          e.field ? `${e.field}: ${e.message}` : e.message
        )
        .join(". ");
    }
    throw new ApiError(res.status, message, data);
  }

  return data as T;
}

export async function apiUpload<T = any>(path: string, formData: FormData): Promise<T> {
  return api<T>(path, { method: "POST", body: formData });
}