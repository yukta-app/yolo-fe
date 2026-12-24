export const API_URL = import.meta.env.SSR
  ? (
      process.env["BACKEND_API_URL"] ||
      import.meta.env["VITE_API_URL"] ||
      "http://localhost:4010/api"
    ).replace(/\/+$/, "")
  : "/api";

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: path === "/inquiries" && init?.method === "POST" ? "omit" : "include",
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  const value: unknown = await res.json();
  return value;
}

export function apiGet(path: string): Promise<unknown> {
  return request(path);
}

export function apiPost(path: string, body: unknown, cookie = ""): Promise<unknown> {
  return request(path, {
    method: "POST",
    headers: { ...(cookie ? { Cookie: cookie } : {}), "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function apiUpload(path: string, body: FormData) {
  return request(path, { method: "POST", body });
}
