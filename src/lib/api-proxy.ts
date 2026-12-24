import { API_URL } from "./api";

// Keep the browser session on the dashboard host. Only forward credentials
// to the configured NestJS service, never to a redirect or a client-provided host.
export async function proxyApi(request: Request): Promise<Response> {
  const { pathname, search } = new URL(request.url);
  if (!pathname.startsWith("/api/")) return new Response(null, { status: 404 });
  const post = request.method === "POST";
  if (!post && request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { allow: "GET, HEAD, POST" } });
  }
  const headers = new Headers();
  const origin = request.headers.get("origin");
  if (post && !origin && pathname !== "/api/inquiries") return new Response(null, { status: 403 });
  if (origin) headers.set("origin", origin);
  const type = request.headers.get("content-type");
  if (type) headers.set("content-type", type);
  const session = request.headers
    .get("cookie")
    ?.split(";")
    .map((pair) => pair.trim())
    .find((pair) => pair.startsWith("yolo_session="));
  if (session && !(post && pathname === "/api/inquiries")) headers.set("cookie", session);
  const init: RequestInit & { duplex: "half" } = {
    method: request.method,
    headers,
    redirect: "error",
    duplex: "half",
    body: post ? request.body : null,
    signal: request.signal,
  };
  try {
    const upstream = await fetch(API_URL + pathname.slice(4) + search, init);
    if (pathname === "/api/session/login" && !upstream.ok) {
      console.warn("Login rejected by upstream", upstream.status, "dashboard origin", origin);
    }
    const outgoing = new Headers({
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    });
    for (const field of ["content-type", "content-disposition"]) {
      const value = upstream.headers.get(field);
      if (value) outgoing.set(field, value);
    }
    if (post && (pathname === "/api/session/login" || pathname === "/api/session/logout")) {
      const cookie = upstream.headers.get("set-cookie");
      if (cookie?.startsWith("yolo_session=")) outgoing.set("set-cookie", cookie);
    }
    return new Response(upstream.body, { status: upstream.status, headers: outgoing });
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    const code =
      cause && typeof cause === "object" && "code" in cause ? cause.code : "request failed";
    console.error("API proxy unavailable. Check BACKEND_API_URL.", code);
    return Response.json({ message: "Backend unavailable" }, { status: 502 });
  }
}
