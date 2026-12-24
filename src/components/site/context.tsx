import { Link } from "@tanstack/react-router";
import { createContext, useContext, type CSSProperties, type ReactNode } from "react";

import type { CmsState, Entry, ModuleDef, Page, TemplateDef, Theme, Website } from "@/lib/cms/types";

export interface SiteView {
  state: CmsState;
  site: Website;
  template: TemplateDef;
  pages: Page[];
  entries: Entry[];
  modules: ModuleDef[];
  /** live: real links, published content only. preview: used inside the dashboards. */
  mode: "live" | "preview";
  editing?: boolean | undefined;
  onNavigate: (pageSlug: string) => void;
}

const SiteContext = createContext<SiteView | null>(null);
export const SiteProvider = SiteContext.Provider;

export function useSite(): SiteView {
  const v = useContext(SiteContext);
  if (!v) throw new Error("useSite must be used inside a SiteRenderer");
  return v;
}

/** Readable text color for a hex background. */
export function contrastOn(hex: string): string {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return "#ffffff";
  const [r, g, b] = [m[1], m[2], m[3]].map((c) => parseInt(c ?? "0", 16) / 255);
  const lum = 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
  return lum > 0.6 ? "#16130f" : "#ffffff";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  const month = MONTHS[Number(m) - 1];
  if (!y || !month || !d) return iso;
  return `${Number(d)} ${month} ${y}`;
}

export function money(value: number): string {
  return `Rs. ${value.toLocaleString("en-US")}`;
}

export function buttonClass(theme: Theme): string {
  const base = "site-action inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold transition hover:opacity-90";
  if (theme.buttonStyle === "pill") return `${base} rounded-full bg-site-primary text-site-on-primary`;
  if (theme.buttonStyle === "outline")
    return `${base} rounded-(--site-radius) border-2 border-site-primary text-site-primary hover:bg-site-primary hover:text-site-on-primary hover:opacity-100`;
  return `${base} rounded-(--site-radius) bg-site-primary text-site-on-primary`;
}

export const HEADING_CLASS: Record<TemplateDef["kit"]["heading"], string> = {
  serif: "font-site-heading font-semibold tracking-tight",
  bold: "font-site-heading font-bold tracking-tight",
  uppercase: "font-site-heading font-semibold uppercase tracking-wide",
  display: "font-site-heading font-extrabold tracking-tighter",
  light: "font-site-heading font-normal tracking-tight",
};

export const CARD_CLASS: Record<TemplateDef["kit"]["card"], string> = {
  bordered: "border border-site-border bg-site-bg",
  elevated: "border border-site-border bg-site-bg shadow-site",
  flat: "bg-site-muted",
};

export const SPACING_CLASS: Record<Theme["spacing"], string> = {
  compact: "py-10 @3xl:py-14",
  comfortable: "py-14 @3xl:py-20",
  spacious: "py-20 @3xl:py-28",
};

export function SiteLink({ slug, className, children, ...attributes }: {
  slug: string;
  className?: string;
  children: ReactNode;
  style?: CSSProperties | undefined;
  "aria-current"?: "page" | undefined;
  tabIndex?: number;
  "data-editor-id"?: string;
}) {
  const v = useSite();
  if (v.mode === "preview") {
    return (
      <button
        type="button"
        className={className}
        {...attributes}
        onClick={(e) => {
          e.stopPropagation();
          v.onNavigate(slug || "home");
        }}
      >
        {children}
      </button>
    );
  }
  if (/^https?:\/\//i.test(slug)) return <a href={slug} className={className} {...attributes}>{children}</a>;
  if(v.state.hostedOrigin) return <a href={slug && slug!=="home"?"/"+encodeURIComponent(slug):"/"} className={className} {...attributes}>{children}</a>;
  if (!slug || slug === "home") {
    return (
      <Link to="/sites/$siteSlug" params={{ siteSlug: v.site.slug }} activeOptions={{exact:true}} className={className} {...attributes}>
        {children}
      </Link>
    );
  }
  return (
    <Link to="/sites/$siteSlug/$pageSlug" params={{ siteSlug: v.site.slug, pageSlug: slug }} className={className} {...attributes}>
      {children}
    </Link>
  );
}
