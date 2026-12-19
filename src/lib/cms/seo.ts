import type { CmsState, Page, Website } from "./types";

function sitePath(site: Website, page?: Page): string {
  const base = `/sites/${site.slug}`;
  return page && page.slug !== "home" ? `${base}/${page.slug}` : base;
}

function escapeXml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

function organization(site: Website, origin: string) {
  return {
    "@type": "Organization",
    name: site.name,
    url: `${origin}${sitePath(site)}`,
    email: site.email,
    telephone: site.phone,
    address: site.address,
  };
}

export function publicJsonLd(site: Website, page: Page) {
  const isHome = page.slug === "home";
  return {
    "@context": "https://schema.org",
    "@type": isHome ? "WebSite" : "WebPage",
    name: page.seoTitle || site.name,
    description: page.seoDescription || site.description,
    url: sitePath(site, page),
    inLanguage: "en",
    publisher: organization(site, ""),
    ...(isHome ? {} : { isPartOf: { "@type": "WebSite", name: site.name, url: sitePath(site) } }),
  };
}

export function buildSitemap(state: CmsState, origin: string): string {
  const entries: string[] = [];
  for (const site of state.websites.filter((w) => w.status === "published")) {
    for (const page of state.pages.filter((p) => p.siteId === site.id && p.status === "published")) {
      const location = `${origin}${sitePath(site, page)}`;
      entries.push(`  <url><loc>${escapeXml(location)}</loc><lastmod>${escapeXml(page.updatedAt)}</lastmod><priority>${page.slug === "home" ? "1.0" : "0.8"}</priority></url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;
}

export function buildRobots(origin: string): string {
  return `User-agent: *\nAllow: /sites/\nDisallow: /admin\nDisallow: /cms\nDisallow: /preview\n\nSitemap: ${origin}/sitemap.xml\n`;
}
