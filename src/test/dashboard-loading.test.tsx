import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SessionGate } from "@/components/dash/SessionGate";
import { ApiError, apiGet } from "@/lib/api";
import { SEED } from "@/lib/cms/seed";
import { getCmsState, syncSiteData, syncWebsites } from "@/lib/cms/store";

vi.mock("@/lib/auth", () => ({ demoMode: false }));
vi.mock("@/lib/api", async (original) => ({
  ...await original<typeof import("@/lib/api")>(),
  apiGet: vi.fn(),
}));
vi.mock("@/lib/cms/store", () => ({
  getCmsState: vi.fn(),
  syncSiteData: vi.fn(),
  syncWebsites: vi.fn(),
}));

beforeEach(() => {
  const owner = SEED.users.find((user) => user.id === "u-rohan");
  if (!owner) throw new Error("Missing website owner fixture");
  vi.mocked(apiGet).mockResolvedValue(owner);
  vi.mocked(getCmsState).mockReturnValue(SEED);
  vi.mocked(syncWebsites).mockResolvedValue(undefined);
  vi.mocked(syncSiteData).mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it("shows the loading screen until the website records arrive", async () => {
  const callbacks: Array<() => void> = [];
  vi.mocked(syncSiteData).mockImplementation(() => new Promise((resolve) => callbacks.push(resolve)));
  render(<SessionGate slug="urbanbrew"><h1>Website editor</h1></SessionGate>);

  expect(screen.getByRole("status")).toHaveTextContent("Loading your website");
  await waitFor(() => expect(syncSiteData).toHaveBeenCalledOnce());
  expect(screen.queryByRole("heading", { name: "Website editor" })).toBeNull();
  callbacks.forEach((complete) => complete());
  expect(await screen.findByRole("heading", { name: "Website editor" })).toBeVisible();
  expect(screen.queryByRole("status")).toBeNull();
});

it("lets the user retry a failed data request", async () => {
  vi.mocked(syncWebsites).mockRejectedValueOnce(new Error("Unavailable"));
  render(<SessionGate slug="urbanbrew"><h1>Website editor</h1></SessionGate>);

  expect(await screen.findByRole("alert")).toHaveTextContent("Couldn’t load this website");
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("heading", { name: "Website editor" })).toBeVisible();
});

it("shows sign-in after an unauthorized session response", async () => {
  vi.mocked(apiGet).mockRejectedValueOnce(new ApiError(401, "/session"));
  render(<SessionGate><h1>Dashboard</h1></SessionGate>);

  expect(screen.getByRole("status")).toHaveTextContent("Loading data");
  expect(await screen.findByRole("form", { name: "Sign in" })).toBeVisible();
  expect(syncWebsites).not.toHaveBeenCalled();
});
