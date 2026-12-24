import { expect, it } from "vitest";
import { isDashboardHost } from "@/lib/cms/platform-host";

it("keeps the dashboard alias available when Vercel provides a different domain", () => {
  expect(isDashboardHost("yolo-fe-zeta.vercel.app", "yolo-fe-build.vercel.app")).toBe(true);
  expect(isDashboardHost("yolo-fe-zeta.vercel.app")).toBe(true);
  expect(isDashboardHost("dashboard.example", "https://dashboard.example/")).toBe(true);
});
it("preserves tenant routing on other hosts", () => {
  expect(isDashboardHost("other.vercel.app")).toBe(false);
  expect(isDashboardHost("cafe.yolo.app")).toBe(false);
  expect(isDashboardHost("yolo-fe-zeta.vercel.app.example")).toBe(false);
});
