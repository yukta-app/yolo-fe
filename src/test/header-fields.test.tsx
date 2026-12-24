import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { HeaderFields } from "@/components/dash/HeaderFields";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { patchWebsite } from "@/lib/cms/api";
import { SEED } from "@/lib/cms/seed";
import { changeTemplate, getCmsState, mutate } from "@/lib/cms/store";
import { parseEditorId } from "@/lib/cms/visual";

vi.mock("@/lib/cms/api", async (original) => ({
  ...(await original<typeof import("@/lib/cms/api")>()),
  patchWebsite: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ demoMode: false }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});

function fixture() {
  const site = SEED.websites.find((item) => item.templateId === "golden-hour");
  const page = SEED.pages.find((item) => item.siteId === site?.id && item.slug === "home");
  if (!site || !page) throw new Error("Missing header fixture");
  return { site: { ...site, theme: { ...site.theme, logoUrl: "/logo.webp" } }, page };
}

it("saves a renamed site and cleared logo together without modifying the page", async () => {
  vi.useFakeTimers();
  const { site, page } = fixture();
  mutate(() => ({ ...SEED, websites: [site] }));
  vi.mocked(patchWebsite).mockResolvedValue(site);
  render(<HeaderFields canManage media={[]} site={site} />);
  fireEvent.change(screen.getByLabelText("Site name"), { target: { value: "Meetpoint Café" } });
  fireEvent.click(screen.getByLabelText("Remove header logo"));
  await vi.runAllTimersAsync();
  expect(patchWebsite).toHaveBeenCalledWith(site.id, {
    name: "Meetpoint Café",
    theme: { ...site.theme, logoUrl: "" },
  });
  expect(getCmsState().pages.find((item) => item.id === page.id)).toEqual(page);
});

it("keeps the custom logo across templates and exposes a visual editing target", () => {
  const { site, page } = fixture();
  const state = changeTemplate({ ...SEED, websites: [site] }, site.id, "sunday-coffee", true);
  const updated = state.websites[0];
  if (!updated) throw new Error("Missing site");
  const edit = vi.fn();
  const view = render(
    <SiteRenderer
      state={state}
      site={updated}
      page={page}
      mode="preview"
      editing
      onEditHeader={edit}
    />,
  );
  const logo = screen.getByTitle("Edit header");
  expect(parseEditorId(logo.getAttribute("data-editor-id") ?? undefined)).toEqual({
    scope: "header",
    id: site.id,
  });
  expect(logo.querySelector("img")).toHaveAttribute("src", "/logo.webp");
  fireEvent.click(logo);
  expect(edit).toHaveBeenCalledOnce();
  view.rerender(<SiteRenderer state={state} site={site} page={page} mode="preview" />);
  expect(view.container.querySelector("header img")).toHaveAttribute("src", "/logo.webp");
  expect(screen.queryByTitle("Edit header")).toBeNull();
});

it("keeps branding read-only for roles without site access", () => {
  render(<HeaderFields canManage={false} media={[]} site={fixture().site} />);
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
});
