import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ModuleToggles, RecommendedPages } from "@/components/dash/ModuleToggles";
import { buildDefaultPages, navFromPages } from "@/lib/cms/factory";
import { MODULES } from "@/lib/cms/modules";
import { SEED } from "@/lib/cms/seed";
import { TEMPLATES } from "@/lib/cms/templates";

afterEach(cleanup);

it("marks both pages recommended and allows independent changes", () => {
  const change = vi.fn();
  render(
    <ModuleToggles
      modules={MODULES}
      enabled={[]}
      recommended={[]}
      onToggle={vi.fn()}
      universalPages={<RecommendedPages pages={{ about: true, contact: true }} onChange={change} />}
    />,
  );
  const universal = within(screen.getByRole("region", { name: "Universal" }));
  expect(screen.getAllByText("Recommended")).toHaveLength(2);
  const about = universal.getByRole("switch", { name: "Enable About" });
  const contact = universal.getByRole("switch", { name: "Enable Contact" });
  expect(about).toBeChecked();
  expect(contact).toBeChecked();
  fireEvent.click(about);
  expect(change).toHaveBeenCalledWith({ about: false, contact: true });
  fireEvent.click(contact);
  expect(change).toHaveBeenCalledWith({ about: true, contact: false });
});

it.each(TEMPLATES)(
  "$name includes each recommended page once and respects exclusions",
  (template) => {
    const demo = SEED.websites.find((item) => item.id === template.demoSiteId);
    if (!demo) throw new Error("Missing demo site");
    const site = { ...demo, templateId: template.id };
    const defaults = buildDefaultPages(site, MODULES, site.createdAt);
    for (const slug of ["about", "contact"]) {
      expect(defaults.filter((page) => page.slug === slug)).toHaveLength(1);
    }
    expect(
      defaults
        .find((page) => page.slug === "contact")
        ?.sections.some((section) => section.type === "contact"),
    ).toBe(true);
    for (const selected of [
      { about: true, contact: false },
      { about: false, contact: true },
      { about: false, contact: false },
    ]) {
      const pages = buildDefaultPages(site, MODULES, site.createdAt, selected);
      const links = navFromPages(pages).map((item) => item.pageSlug);
      expect(links.includes("about")).toBe(selected.about);
      expect(links.includes("contact")).toBe(selected.contact);
      for (const section of pages.flatMap((page) => page.sections)) {
        const href = section.props["buttonHref"];
        if (href === "about" || href === "contact") expect(links).toContain(href);
      }
    }
  },
);
