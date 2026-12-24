import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { buildDefaultPages, navFromPages } from "@/lib/cms/factory";
import { INDUSTRIES } from "@/lib/cms/industries";
import { MODULES } from "@/lib/cms/modules";
import { VARIANTS } from "@/lib/cms/sections";
import { SEED } from "@/lib/cms/seed";
import { buildStarterEntries } from "@/lib/cms/starter-content";
import { STARTER_TEMPLATES } from "@/lib/cms/starter-templates";

describe("college and café starters", () => {
  it.each(STARTER_TEMPLATES)("$name generates editable pages, entries and local photo references", template => {
    const demo = SEED.websites.find(site => site.id === template.demoSiteId);
    expect(demo).toBeDefined();
    if (!demo) throw new Error("Missing demo website");
    expect(INDUSTRIES.find(industry => industry.id === demo.industryId)?.templates).toContain(template.id);
    const site = { ...demo, id: "new-website", name: "My website" };
    const pages = buildDefaultPages(site, MODULES, site.createdAt);
    const entries = buildStarterEntries(site, MODULES, site.createdAt);
    const slugs = new Set(navFromPages(pages).map(item => item.pageSlug));
    expect(slugs).toEqual(new Set(demo.industryId === "college"
      ? ["home", "programs", "admissions", "about", "contact"]
      : ["home", "menu", "gallery", "about", "contact"]));
    expect(entries.length).toBeGreaterThan(2);
    const photos = new Set<string>();
    for (const page of pages) {
      expect(page.siteId).toBe(site.id);
      for (const section of page.sections) {
        expect(VARIANTS[section.type]).toContain(section.variant);
        const href = section.props["buttonHref"];
        if (section.props["buttonLabel"] && href) expect(slugs.has(href)).toBe(true);
        const image = section.props["image"];
        if (image) {
          photos.add(image);
          expect(section.props["imageAlt"]).toBeTruthy();
        }
        const source = section.props["source"];
        if (source) expect(entries.some(entry => entry.moduleId === source)).toBe(true);
      }
    }
    for (const entry of entries) {
      expect(entry.siteId).toBe(site.id);
      const image = entry.data["image"];
      if (typeof image === "string") photos.add(image);
    }
    expect(photos.size).toBeGreaterThanOrEqual(2);
    for (const photo of photos) {
      expect(photo).toMatch(/^\/template-photos\/[\w-]+\.webp$/);
      expect(existsSync(resolve("public", photo.slice(1)))).toBe(true);
    }
    expect(buildStarterEntries({ ...site, modules: [] }, MODULES, site.createdAt)).toEqual([]);
    const pagesWithoutModules = buildDefaultPages({ ...site, modules: [] }, MODULES, site.createdAt);
    expect(pagesWithoutModules.flatMap(page => page.sections).some(section => section.type === "collection")).toBe(false);
  });
});
