import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ThemeEditor } from "@/components/dash/ThemeEditor";
import { DesignPreview } from "@/components/dash/DesignPreview";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { isWebsite } from "@/lib/cms/api";
import { SEED } from "@/lib/cms/seed";
import { resetTheme, validScale } from "@/lib/cms/theme-settings";
import type { Theme } from "@/lib/cms/types";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function fixture() {
  const site = SEED.websites.find((item) => item.templateId === "golden-hour");
  const page = SEED.pages.find((item) => item.siteId === site?.id && item.slug === "home");
  if (!site || !page) throw new Error("Missing theme preview");
  return { site, page };
}

function EditorPreview() {
  const { site, page } = fixture();
  const [theme, setTheme] = useState(site.theme);
  return (
    <>
      <ThemeEditor theme={theme} onChange={setTheme} />
      <SiteRenderer state={SEED} site={{ ...site, theme }} page={page} mode="preview" />
    </>
  );
}

it("applies a palette, a hex override and adjustable typography to the renderer", () => {
  const { container } = render(<EditorPreview />);
  const root = container.querySelector(".site-root");
  fireEvent.click(screen.getByRole("button", { name: "Midnight" }));
  expect(root).toHaveStyle({ "--sb": "#182937" });
  const hex = screen.getByLabelText("Primary hex");
  fireEvent.change(hex, { target: { value: "665544" } });
  expect(root).toHaveStyle({ "--sp": "#665544" });
  fireEvent.change(hex, { target: { value: "bad" } });
  expect(hex).toHaveAttribute("aria-invalid", "true");
  expect(root).toHaveStyle({ "--sp": "#665544" });
  fireEvent.blur(hex);
  fireEvent.click(screen.getByText("Typography"));
  fireEvent.change(screen.getByLabelText("Hero heading"), { target: { value: "90" } });
  fireEvent.change(screen.getByLabelText("Body line height"), { target: { value: "1.8" } });
  expect(root).toHaveStyle({ "--theme-heroSize": "90px", "--theme-lineHeight": "1.8" });
  fireEvent.click(screen.getByLabelText("Reset Hero heading"));
  expect(root).toHaveAttribute("data-scale", "lineHeight");
});

it("keeps component designs on reset and accepts both legacy and custom themes", () => {
  const { site } = fixture();
  const theme: Theme = {
    ...site.theme,
    logoUrl: "/logo.png",
    scale: { width: 1040, shade: 50 },
    design: { footer: { logoUrl: "/custom.png", showLogo: true } },
  };
  expect(isWebsite(site)).toBe(true);
  expect(isWebsite({ ...site, theme })).toBe(true);
  expect(validScale({ width: -100 })).toBe(false);
  expect(validScale({ tracking: "invalid" })).toBe(false);
  expect(resetTheme(site.theme, theme)).toEqual({
    ...site.theme,
    logoUrl: theme.logoUrl,
    design: theme.design,
  });
});

it("previews other pages at mobile width", () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  const { site } = fixture();
  const contact = SEED.pages.find((item) => item.siteId === site.id && item.slug === "contact");
  if (!contact) throw new Error("Missing contact page");
  const { container } = render(<DesignPreview site={site} state={SEED} part="theme" />);
  fireEvent.change(screen.getByLabelText("Preview page"), { target: { value: contact.id } });
  expect(container.querySelector("form")).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("Mobile"));
  expect(container.querySelector("[inert]")).toHaveStyle({ width: "375px" });
});
