import { describe, expect, it } from "vitest";

import { entriesForSection, resolvePublicPage } from "@/lib/cms/public";
import { SEED } from "@/lib/cms/seed";
import { makeSection } from "@/lib/cms/sections";
import { changeTemplate, setModuleEnabled, updateSite } from "@/lib/cms/store";

const GVS = "site-gvs";
const gvs = (state = SEED) => {
  const site = state.websites.find((w) => w.id === GVS);
  if (!site) throw new Error("demo site missing");
  return site;
};

describe("website rules", () => {
  it("changing a website's template keeps all of its pages and content", () => {
    const next = changeTemplate(SEED, GVS, "modern-campus", true);
    expect(gvs(next).templateId).toBe("modern-campus");
    expect(next.pages).toEqual(SEED.pages);
    expect(next.entries).toEqual(SEED.entries);
  });

  it("turning a module off hides its content without deleting it, and turning it on brings it back", () => {
    const section = makeSection("notices-board", "t1", { limit: "" });
    const before = entriesForSection(section, gvs(), SEED.entries);
    expect(before.length).toBeGreaterThan(0);

    const off = setModuleEnabled(SEED, GVS, "notices", false);
    expect(off.entries).toEqual(SEED.entries);
    expect(entriesForSection(section, gvs(off), off.entries)).toEqual([]);

    const on = setModuleEnabled(off, GVS, "notices", true);
    expect(entriesForSection(section, gvs(on), on.entries)).toEqual(before);
  });

  it("visitors never see draft entries", () => {
    const section = makeSection("notices-board", "t2", { limit: "" });
    const shown = entriesForSection(section, gvs(), SEED.entries);
    expect(SEED.entries.some((e) => e.siteId === GVS && e.moduleId === "notices" && e.status === "draft")).toBe(true);
    expect(shown.every((e) => e.status === "published")).toBe(true);
  });

  it("visitors only get published pages of published websites", () => {
    expect(resolvePublicPage(SEED, "greenvalleyschool", "home").kind).toBe("ok");
    expect(resolvePublicPage(SEED, "greenvalleyschool", "alumni").kind).toBe("not-found");
    expect(resolvePublicPage(SEED, "kathmanducollege", "home").kind).toBe("not-found");
    expect(resolvePublicPage(SEED, "lakesidehotel", "home").kind).toBe("unavailable");
    const unpublished = updateSite(SEED, GVS, { status: "draft" });
    expect(resolvePublicPage(unpublished, "greenvalleyschool", "home").kind).toBe("not-found");
  });

  it("content belongs to one website only", () => {
    const section = makeSection("featured-menu", "t3", { limit: "" });
    const cafe = SEED.websites.find((w) => w.id === "site-ub");
    if (!cafe) throw new Error("demo site missing");
    expect(entriesForSection(section, cafe, SEED.entries).every((e) => e.siteId === "site-ub")).toBe(true);
    expect(entriesForSection(section, gvs(), SEED.entries)).toEqual([]);
  });
});
