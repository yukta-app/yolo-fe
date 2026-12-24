import { themeWithLogo } from "@/lib/cms/branding";
import { ScaledPreview } from "@/components/site/ScaledPreview";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { SEED } from "@/lib/cms/seed";
import type { CmsState, TemplateDef, Website } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

/** The site a template is shown with: the given site, or the template's demo site, restyled. */
export function siteInTemplate(state: CmsState, template: TemplateDef, base?: Website): Website | undefined {
  const site = base ?? state.websites.find((w) => w.id === template.demoSiteId) ?? SEED.websites.find((w) => w.id === template.demoSiteId) ?? state.websites[0];
  if (!site) return undefined;
  return { ...site, templateId: template.id, theme: base && base.templateId === template.id ? base.theme : themeWithLogo(template.theme, site.theme) };
}

/** Add local fixture content when the API database has no demo website records. */
export function templatePreviewState(state: CmsState, template: TemplateDef): CmsState {
  const site = SEED.websites.find((website) => website.id === template.demoSiteId);
  if (!site || state.pages.some((page) => page.siteId === site.id)) return state;
  return {
    ...state,
    pages: [...state.pages.filter((page) => page.siteId !== site.id), ...SEED.pages.filter((page) => page.siteId === site.id)],
    entries: [...state.entries.filter((entry) => entry.siteId !== site.id), ...SEED.entries.filter((entry) => entry.siteId === site.id)],
    modules: state.modules.length > 0 ? state.modules : SEED.modules,
  };
}

/** A live, scaled-down rendering of a website's home page at desktop or phone width. */
export function SiteThumb({ state, site, device = "desktop", className }: { state: CmsState; site: Website; device?: "desktop" | "mobile"; className?: string }) {
  const page = state.pages.find((p) => p.siteId === site.id && p.slug === "home") ?? state.pages.find((p) => p.siteId === site.id);
  if (!page) return <div className={cn("bg-muted", className)} />;
  return (
    <ScaledPreview width={device === "desktop" ? 1280 : 390} className={cn("bg-card", className)}>
      <SiteRenderer state={state} site={site} page={page} mode="preview" />
    </ScaledPreview>
  );
}

export function TemplateThumb({ state, template, base, className }: { state: CmsState; template: TemplateDef; base?: Website; className?: string }) {
  const previewState = templatePreviewState(state, template);
  const site = siteInTemplate(previewState, template, base);
  if (!site) return null;
  return (
    <div className={cn("relative bg-canvas", className)}>
      <SiteThumb state={previewState} site={site} className="aspect-[16/11] w-full" />
      <div className="absolute bottom-3 right-3 w-[19%] overflow-hidden rounded-lg border-2 border-foreground shadow-soft">
        <SiteThumb state={previewState} site={site} device="mobile" className="aspect-[9/17] w-full" />
      </div>
    </div>
  );
}
