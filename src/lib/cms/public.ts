import type { CmsState, Entry, Page, Section, Website } from "./types";

export type PublicResult =
  | { kind: "ok"; site: Website; page: Page }
  | { kind: "unavailable"; site: Website }
  | { kind: "not-found" };

/**
 * What a visitor gets for an address. Only published pages of published websites are served;
 * suspended websites show a maintenance notice, and drafts and archived websites do not exist.
 */
export function resolvePublicPage(state: CmsState, siteSlug: string, pageSlug: string): PublicResult {
  const site = state.websites.find((w) => w.slug === siteSlug);
  if (!site || site.status === "draft" || site.status === "archived") return { kind: "not-found" };
  if (site.status === "suspended") return { kind: "unavailable", site };
  const page = state.pages.find((p) => p.siteId === site.id && p.slug === pageSlug && p.status === "published");
  return page ? { kind: "ok", site, page } : { kind: "not-found" };
}

/** Entries a dynamic section shows: published only, and none while the module is turned off. */
export function entriesForSection(section: Section, site: Website, entries: Entry[], preview = false): Entry[] {
  const source = section.props["source"] ?? "";
  if (!source || !site.modules.includes(source)) return [];
  let items = entries.filter((e) => e.siteId === site.id && e.moduleId === source && (e.status === "published" || (preview && e.live)));
  if (section.props["featuredOnly"] === "yes") items = items.filter((e) => e.featured);
  const limit = Number(section.props["limit"] ?? "");
  return limit > 0 ? items.slice(0, limit) : items;
}
