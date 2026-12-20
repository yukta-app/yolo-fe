import { Link } from "@tanstack/react-router";

import { resolvePublicPage } from "@/lib/cms/public";
import { publicJsonLd } from "@/lib/cms/seo";
import type { CmsState } from "@/lib/cms/types";

import { SiteRenderer } from "./SiteRenderer";

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md text-center">
        <h1 className="font-display text-5xl">{title}</h1>
        <p className="mt-3 text-muted-foreground">{text}</p>
        <Link to="/" className="mt-6 inline-block text-sm font-medium text-brand hover:underline">Back to Yolo</Link>
      </div>
    </div>
  );
}

/** A public website page, resolved from the address by the shared rendering engine. */
export function PublicPage({ state, siteSlug, pageSlug }: { state:CmsState; siteSlug: string; pageSlug: string }) {

  const result = resolvePublicPage(state, siteSlug, pageSlug);
  if (result.kind === "unavailable") {
    return <Notice title="Back soon" text={`${result.site.name} is temporarily unavailable. Please check again later.`} />;
  }
  if (result.kind === "not-found") {
    return <Notice title="Page not found" text="This page does not exist or has not been published." />;
  }
  return <SiteRenderer state={state} site={result.site} page={result.page} mode="live" className="min-h-screen" />;
}

export function publicHead(siteSlug: string, pageSlug: string, state: Parameters<typeof resolvePublicPage>[0]) {
  const result = resolvePublicPage(state, siteSlug, pageSlug);
  if (result.kind !== "ok") {
    return { meta: [{ title: "Page not available" }, { name: "robots", content: "noindex" }] };
  }
  const { page, site } = result;
  const canonical = state.hostedOrigin ? state.hostedOrigin+"/"+(page.slug==="home"?"":page.slug) : `/sites/${site.slug}${page.slug === "home" ? "" : `/${page.slug}`}`;
  return {
    meta: [
      { title: page.seoTitle },
      { name: "description", content: page.seoDescription },
      { property: "og:title", content: page.seoTitle },
      { property: "og:description", content: page.seoDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: canonical }],
    scripts: [
      {
        attrs: { type: "application/ld+json" },
        children: JSON.stringify(publicJsonLd(site, page,state.hostedOrigin)).replaceAll("<","\\u003c"),
      },
    ],
  };
}
