import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { afterEach, expect, it, vi } from "vitest";
import { getRouter } from "@/router";

vi.mock("@/routes/__root", async () => {
  const { createRootRoute, Outlet } = await import("@tanstack/react-router");
  return { Route: createRootRoute({ component: Outlet }) };
});

vi.mock("@/lib/auth", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/auth")>(),
  demoMode: true,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("opens the published site separately and returns from preview to Pages", async () => {
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    disconnect() {}
  });
  const path = "/cms/urbanbrew/pages";
  const history = createMemoryHistory({ initialEntries: [path] });
  const router = getRouter();
  router.update({ ...router.options, history, scrollRestoration: false });
  render(<RouterProvider router={router} />);

  const live = await screen.findByRole("link", { name: "View site" });
  expect(live).toHaveAttribute("target", "_blank");
  expect(live).toHaveAttribute("href", "/sites/urbanbrew");

  const preview = await screen.findByRole("link", { name: "Preview site" });
  fireEvent.click(preview);
  const back = await screen.findByRole("link", { name: "Back to Pages" });
  expect(back).toHaveAttribute("href", path);
  fireEvent.click(back);
  await screen.findByRole("link", { name: "Preview site" });
  expect(router.state.location.pathname).toBe(path);
});
