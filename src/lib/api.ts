export function backendUrl(value: string) {
  const base = value.trim().replace(/\/+$/, "");
  return /^https?:\/\/[^/?#]+$/i.test(base) ? base + "/api" : base;
}

export const API_URL = import.meta.env.SSR
  ? backendUrl(
      process.env["BACKEND_API_URL"]?.trim() ||
        import.meta.env["VITE_API_URL"] ||
        "http://localhost:4010/api",
    )
  : "/api";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    path: string,
  ) {
    super(`API ${status}: ${path}`);
  }
}

export function signInError(error: unknown) {
  if (!(error instanceof ApiError))
    return "Couldn’t connect to the sign-in service. Please try again.";
  switch (error.status) {
    case 401:
      return "Couldn’t sign in. Check your email and password and try again.";
    case 403:
      return "This dashboard address isn’t authorized. Check the dashboard URL with your administrator.";
    case 404:
      return "The sign-in endpoint was not found. Check the backend URL.";
    case 429:
      return "Too many sign-in attempts. Wait a minute before trying again.";
    default:
      return `The sign-in service returned an error (${error.status}). Please try again.`;
  }
}

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: path === "/inquiries" && init?.method === "POST" ? "omit" : "include",
  });
  if (!res.ok) throw new ApiError(res.status, path);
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
