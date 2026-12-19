import { useEffect } from "react";

import { syncSiteData, useCms } from "./store";

/** The website a dashboard screen is working on, with only that website's records. */
export function useSiteData(siteSlug: string) {
  const state = useCms();
  const site = state.websites.find((w) => w.slug === siteSlug);
  const id = site?.id ?? "";
  useEffect(() => {
    if (id) syncSiteData(id);
  }, [id]);
  return {
    state,
    site,
    pages: state.pages.filter((p) => p.siteId === id),
    entries: state.entries.filter((e) => e.siteId === id),
    media: state.media.filter((m) => m.siteId === id),
    inquiries: state.inquiries.filter((q) => q.siteId === id),
    modules: state.modules.filter((m) => site?.modules.includes(m.id)),
  };
}
