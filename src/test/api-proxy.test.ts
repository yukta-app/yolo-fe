import { afterEach, expect, it, vi } from "vitest";
import { proxyApi } from "@/lib/api-proxy";

vi.mock("@/lib/api", () => ({ API_URL: "https://backend.example/api" }));
afterEach(() => {
  vi.unstubAllGlobals();
});
const origin = "https://dashboard.example";

it.each(["login", "logout"])(
  "returns the backend %s cookie on the dashboard origin",
  async (action) => {
    const cookie =
      action === "login"
        ? "yolo_session=test; Path=/; Secure; HttpOnly; SameSite=Lax"
        : "yolo_session=; Path=/; Max-Age=0";
    const upstream = vi.fn(async (url: string, init: RequestInit) => {
      expect(url).toBe("https://backend.example/api/session/" + action);
      expect(new Headers(init.headers).get("cookie")).toBe("yolo_session=test");
      expect(new Headers(init.headers).get("origin")).toBe(origin);
      expect(init.redirect).toBe("error");
      expect(await new Response(init.body).text()).toBe("{}");
      return Response.json({ ok: true }, { headers: { "set-cookie": cookie } });
    });
    vi.stubGlobal("fetch", upstream);
    const response = await proxyApi(
      new Request(origin + "/api/session/" + action, {
        method: "POST",
        headers: { origin, cookie: "other=private; yolo_session=test" },
        body: "{}",
      }),
    );
    expect(response.headers.get("set-cookie")).toBe(cookie);
    expect(response.headers.get("cache-control")).toContain("no-store");
  },
);
it("keeps public submissions anonymous", async () => {
  const upstream = vi.fn(async (_url: string, init: RequestInit) =>
    Response.json({ authenticated: new Headers(init.headers).has("cookie") }),
  );
  vi.stubGlobal("fetch", upstream);
  const response = await proxyApi(
    new Request(origin + "/api/inquiries", {
      method: "POST",
      headers: { origin, cookie: "yolo_session=test" },
    }),
  );
  expect(await response.json()).toEqual({ authenticated: false });
});
