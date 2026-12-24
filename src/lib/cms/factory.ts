import { starterPageContent } from "./starter-content";
import { makeSection, sectionDefForModule } from "./sections";
import type { ModuleDef, Page, Section, Website } from "./types";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---- Factories ----------------------------------------------------------

function page(site: Website, n: number, title: string, slug: string, sections: Section[], at: string): Page {
  return {
    id: `${site.id}-p${n}`,
    siteId: site.id,
    title,
    slug,
    status: "published",
    seoTitle: slug === "home" ? [site.name, site.tagline].filter(Boolean).join(" — ") : `${title} | ${site.name}`,
    seoDescription: site.description,
    sections,
    updatedAt: at,
  };
}

export interface SitePages {
  about: boolean;
  contact: boolean;
}

export function buildDefaultPages(site: Website, modules: ModuleDef[], at: string, selected: SitePages = { about: true, contact: true }): Page[] {
  const pages = buildTemplatePages(site, modules, at);
  const excluded = new Set<string>();
  if (!selected.about) excluded.add("about");
  if (!selected.contact) excluded.add("contact");
  if (!excluded.size) return pages;
  return pages.filter(page => !excluded.has(page.slug)).map(page => ({
    ...page,
    sections: page.sections.flatMap(section => {
      if (!excluded.has(section.props["buttonHref"] ?? "")) return [section];
      if (section.type === "cta") return [];
      return [{ ...section, props: { ...section.props, buttonHref: "", buttonLabel: "" } }];
    }),
  }));
}

/** Starter pages for a new website: Home, About, one page per enabled module (up to four) and Contact. */
function buildTemplatePages(site: Website, modules: ModuleDef[], at: string): Page[] {
  const starterPages = starterPageContent(site, modules);
  if (starterPages) return starterPages.map((starter, index) => page(site, index + 1, starter.title, starter.slug, starter.sections, at));
  const enabled = site.modules
    .map((id) => modules.find((m) => m.id === id))
    .filter((m): m is ModuleDef => m !== undefined && sectionDefForModule(m.id) !== undefined);
  const sid = (p: number, i: number) => `${site.id}-p${p}-s${i}`;
  const collection = (m: ModuleDef, p: number, i: number, extra: Record<string, string> = {}) =>
    makeSection(sectionDefForModule(m.id)?.id ?? "rich-text", sid(p, i), { title: m.name, ...extra });

  const home = page(site, 1, "Home", "home", [
    makeSection("hero-banner", sid(1, 1), { variant: "centered", tone: "primary", title: site.name, subtitle: site.tagline || site.description, buttonLabel: "Contact us", buttonHref: "contact" }),
    makeSection("about", sid(1, 2), { title: `Welcome to ${site.name}`, body: site.description || "Introduce your organization here." }),
    ...enabled.slice(0, 2).map((m, i) => collection(m, 1, 3 + i, { limit: "3", tone: i === 0 ? "muted" : "default" })),
    makeSection("call-to-action", sid(1, 9), { tone: "primary" }),
  ], at);
  const about = page(site, 2, "About", "about", [
    makeSection("rich-text", sid(2, 1), { title: `About ${site.name}`, body: site.description || "Tell your story here." }),
    makeSection("features-grid", sid(2, 2), { tone: "muted" }),
  ], at);
  const modulePages = enabled.slice(0, 4).map((m, i) =>
    page(site, 3 + i, m.name, slugify(m.name), [collection(m, 3 + i, 1)], at),
  );
  const contact = page(site, 9, "Contact", "contact", [makeSection("contact-form", sid(9, 1))], at);
  return [home, about, ...modulePages, contact];
}

export function navFromPages(pages: Page[]) {
  return pages.map((p) => ({ id: `nav-${p.id}`, label: p.title, pageSlug: p.slug, visible: true }));
}
