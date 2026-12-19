const API_URL = import.meta.env["VITE_API_URL"] ?? "http://localhost:4010/api";

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(`${API_URL}${path}`, init);
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  const value: unknown = await res.json();
  return value;
}

export function apiGet(path: string): Promise<unknown> {
  return request(path);
}

export function apiPost(path: string, body: unknown): Promise<unknown> {
  return request(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function apiPatch(path: string, body: unknown): Promise<unknown> {
  return request(path, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function apiDelete(path: string): Promise<void> {
  return request(path, { method: "DELETE" }).then(() => undefined);
}
