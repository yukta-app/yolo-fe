import { getRequest } from "@tanstack/react-start/server";
import { apiGet } from "../api";
import { createServerFn } from "@tanstack/react-start";
import { fetchPublished } from "./api";
import { demoMode } from "../auth";
import { SEED } from "./seed";
import type { CmsState } from "./types";

export const emptyPublicState: CmsState = {
  websites: [],
  pages: [],
  entries: [],
  modules: [],
  industries: [],
  templates: [],
  users: [],
  activity: [],
  media: [],
  inquiries: [],
  forms: [],
  pageRevisions: [],
};

export const loadLiveSite = createServerFn({ method: "GET" })
  .validator((slug: string) => {
    if (typeof slug !== "string" || !slug) throw new Error("Missing site slug");
    return slug;
  })
  .handler(async ({ data }): Promise<CmsState> => {
    const url = new URL(getRequest().url);
    const hosted = await resolveHost(url);
    if (hosted !== null && hosted !== data) return emptyPublicState;
    return publishedState(data, hosted ? url.origin : "");
  });

export async function resolveHost(url: URL) {
  const host = url.hostname.toLowerCase();
  const platform = import.meta.env["VITE_PLATFORM_HOST"] || "yolo.app";
  if (demoMode || [platform, "www." + platform, "localhost", "127.0.0.1", "[::1]"].includes(host)) return null;
  const result = await apiGet("/public/host/" + encodeURIComponent(host));
  return result && typeof result === "object" && "slug" in result && typeof result.slug === "string" ? result.slug : "";
}

export const loadHostedSite = createServerFn({ method: "GET" }).handler(async () => {
  const url = new URL(getRequest().url);
  const slug = await resolveHost(url);
  return slug === null ? null : slug ? publishedState(slug, url.origin) : emptyPublicState;
});

async function publishedState(data: string, hostedOrigin: string): Promise<CmsState> {
  const source = demoMode ? SEED : await fetchPublished(data);
  if (!source) return emptyPublicState;
  const { websites, pages, entries, forms, templates, modules } = source;
  const site = websites.find((item) => item.slug === data);
  if (!site || (site.status !== "published" && site.status !== "suspended")) return emptyPublicState;
  const { domainVerification, ...visible } = site;
  const result = { ...emptyPublicState, hostedOrigin, websites: [{ ...visible, ownerId: "" }] };
  if (site.status === "suspended") return result;
  return {
    ...result,
    pages: pages
      .filter((page) => page.siteId === site.id && page.status === "published")
      .map((page) => ({ ...page, sections: page.sections.filter((section) => !section.hidden) })),
    entries: entries.filter(
      (entry) => entry.siteId === site.id && entry.status === "published" && site.modules.includes(entry.moduleId),
    ),
    forms: forms.filter((form) => form.siteId === site.id && form.enabled).map((form) => ({ ...form, notifyEmail: "" })),
    templates: templates.filter((template) => template.id === site.templateId),
    modules: modules.filter((mod) => site.modules.includes(mod.id)),
  };
}
