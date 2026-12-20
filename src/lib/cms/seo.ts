import type { Page, Website } from "./types";

function sitePath(site: Pick<Website,"slug">, page?: Pick<Page,"slug">): string {
  const base = `/sites/${site.slug}`;
  return page && page.slug !== "home" ? `${base}/${page.slug}` : base;
}

function escapeXml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

function organization(site: Website, origin: string) {
  const schema:Record<string,string> = {
    school:"School",college:"CollegeOrUniversity",university:"CollegeOrUniversity",
    cafe:"CafeOrCoffeeShop", restaurant:"Restaurant",hotel:"Hotel",travel:"TravelAgency",
  };
  return {
    "@type": schema[site.industryId] ?? "Organization",
    name: site.name,
    url: origin ? origin+"/" : sitePath(site),
    email: site.email,
    telephone: site.phone,
    address: site.address,
  };
}

export function publicJsonLd(site: Website, page: Page,origin="") {
  const isHome = page.slug === "home";
  return {
    "@context": "https://schema.org",
    "@type": isHome ? "WebSite" : "WebPage",
    name: page.seoTitle || site.name,
    description: page.seoDescription || site.description,
    url: origin ? origin+"/"+(isHome?"":page.slug) : sitePath(site, page),
    inLanguage: "en",
    publisher: organization(site, origin),
    ...(isHome ? {} : { isPartOf: { "@type": "WebSite", name: site.name, url: origin ? origin+"/" : sitePath(site) } }),
  };
}

export function buildSitemap(state: {websites:Pick<Website,"id"|"status"|"slug">[];pages:Pick<Page,"siteId"|"slug"|"status"|"updatedAt">[]}, origin: string,hosted=false): string {
  const entries: string[] = [];
  for (const site of state.websites.filter((w) => w.status === "published")) {
    for (const page of state.pages.filter((p) => p.siteId === site.id && p.status === "published")) {
      const location = hosted ? origin+"/"+(page.slug==="home"?"":page.slug) : `${origin}${sitePath(site, page)}`;
      entries.push(`  <url><loc>${escapeXml(location)}</loc><lastmod>${escapeXml(page.updatedAt)}</lastmod><priority>${page.slug === "home" ? "1.0" : "0.8"}</priority></url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;
}

export function buildRobots(origin: string): string {
  return `User-agent: *\nAllow: /sites/\nDisallow: /admin\nDisallow: /cms\nDisallow: /preview\n\nSitemap: ${origin}/sitemap.xml\n`;
}
