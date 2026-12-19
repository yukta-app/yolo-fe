import { Clock, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { useState } from "react";

import type { CmsState, Page, Section, Website } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

import { HEADING_CLASS, SiteLink, SiteProvider, buttonClass, contrastOn, useSite, type SiteView } from "./context";
import { SectionBody } from "./sections";

function visibleNav(site: Website, pages: Page[], mode: SiteView["mode"]) {
  return site.nav.filter((n) => {
    if (!n.visible) return false;
    const page = pages.find((p) => p.slug === n.pageSlug);
    return page !== undefined && (mode === "preview" || page.status === "published");
  });
}

function Logo({ centered = false }: { centered?: boolean }) {
  const { site, template } = useSite();
  const initials = site.name.split(" ").map((w) => w[0] ?? "").join("").slice(0, 2).toUpperCase();
  return (
    <SiteLink slug="home" className={cn("flex items-center gap-3 text-left", centered && "flex-col gap-2 text-center")}>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-(--site-radius) bg-site-primary text-sm font-bold text-site-on-primary">{initials}</span>
      <span className="min-w-0">
        <span className={cn(HEADING_CLASS[template.kit.heading], "block truncate leading-tight", centered ? "text-3xl" : "text-lg")}>{site.name}</span>
        {template.kit.header === "topbar" || centered ? <span className="block truncate text-xs text-site-soft">{site.tagline}</span> : null}
      </span>
    </SiteLink>
  );
}

function Header({ currentSlug }: { currentSlug: string }) {
  const { site, template, pages, mode } = useSite();
  const [open, setOpen] = useState(false);
  const nav = visibleNav(site, pages, mode);
  const kit = template.kit;
  const linkClass = kit.heading === "uppercase" || kit.header === "centered" ? "text-xs font-semibold uppercase tracking-[0.16em]" : "text-sm font-medium";
  const desktopLinks = nav.map((n) => {
    const kids = (n.children ?? []).filter((c) => c.visible);
    if (kids.length === 0) {
      return (
        <SiteLink key={n.id} slug={n.pageSlug} className={cn(linkClass, "transition-colors hover:text-site-primary", n.pageSlug === currentSlug ? "text-site-primary" : "text-site-fg")}>
          {n.label}
        </SiteLink>
      );
    }
    return (
      <details key={n.id} className="group relative">
        <summary className={cn(linkClass, "flex cursor-pointer list-none items-center gap-1 transition-colors hover:text-site-primary", n.pageSlug === currentSlug ? "text-site-primary" : "text-site-fg")}>
          {n.label}<span className="text-[10px]">▾</span>
        </summary>
        <div className="absolute left-0 top-full z-20 mt-2 min-w-44 rounded-(--site-radius) border border-site-border bg-site-bg p-2 shadow-lg">
          <SiteLink slug={n.pageSlug} className="block rounded-(--site-radius) px-3 py-2 text-sm hover:bg-site-secondary">{n.label}</SiteLink>
          {kids.map((c) => <SiteLink key={c.id} slug={c.pageSlug} className="block rounded-(--site-radius) px-3 py-2 text-sm hover:bg-site-secondary">{c.label}</SiteLink>)}
        </div>
      </details>
    );
  });
  const mobileLinks = nav.flatMap((n) => {
    const kids = (n.children ?? []).filter((c) => c.visible);
    return [
      <SiteLink key={n.id} slug={n.pageSlug} className={cn("rounded-(--site-radius) py-2.5 text-left text-base font-medium transition-colors hover:text-site-primary", n.pageSlug === currentSlug ? "text-site-primary" : "text-site-fg")}>{n.label}</SiteLink>,
      ...kids.map((c) => <SiteLink key={c.id} slug={c.pageSlug} className="rounded-(--site-radius) py-2 pl-4 text-left text-sm text-site-soft hover:text-site-primary">{c.label}</SiteLink>),
    ];
  });
  const toggle = (
    <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex size-10 items-center justify-center rounded-(--site-radius) border border-site-border @4xl:hidden">
      {open ? <X className="size-5" /> : <Menu className="size-5" />}
    </button>
  );
  return (
    <header className={cn("relative z-10 bg-site-bg text-site-fg", kit.header !== "minimal" && "border-b border-site-border")}>
      {kit.header === "topbar" ? (
        <div className="site-tone site-tone-dark bg-site-bg text-site-fg">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-5 py-2 text-xs @3xl:px-8">
            <span className="flex items-center gap-1.5"><Phone className="size-3.5" />{site.phone}</span>
            <span className="flex items-center gap-1.5"><Mail className="size-3.5" />{site.email}</span>
            <span className="ml-auto hidden items-center gap-1.5 @3xl:flex"><Clock className="size-3.5" />{site.hours}</span>
          </div>
        </div>
      ) : null}
      {kit.header === "centered" ? (
        <div className="mx-auto max-w-6xl px-5 @3xl:px-8">
          <div className="relative flex items-center justify-center py-6">
            <Logo centered />
            <div className="absolute right-0">{toggle}</div>
          </div>
          <nav className="hidden items-center justify-center gap-8 border-t border-site-border py-3.5 @4xl:flex">{desktopLinks}</nav>
        </div>
      ) : (
        <div className={cn("mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 @3xl:px-8", kit.header === "minimal" ? "py-6" : "py-4")}>
          <Logo />
          <div className="flex items-center gap-7">
            <nav className="hidden items-center gap-7 @4xl:flex">{desktopLinks}</nav>
            {kit.header === "classic" ? (
              <SiteLink slug="contact" className={cn(buttonClass(site.theme), "hidden px-4 py-2 @4xl:inline-flex")}>Contact us</SiteLink>
            ) : null}
            {toggle}
          </div>
        </div>
      )}
      {open ? (
        <nav className="flex flex-col gap-1 border-t border-site-border px-5 py-3 @4xl:hidden">{mobileLinks}</nav>
      ) : null}
    </header>
  );
}

function Footer() {
  const { site, template, pages, mode } = useSite();
  const nav = visibleNav(site, pages, mode);
  const h = HEADING_CLASS[template.kit.heading];
  const contact = [
    { icon: MapPin, text: site.address },
    { icon: Phone, text: site.phone },
    { icon: Mail, text: site.email },
  ];
  const columns = site.footer?.columns?.length ? site.footer.columns : [{ id: "default", title: "Quick links", links: nav.map((n) => ({ id: n.id, label: n.label, pageSlug: n.pageSlug })) }];
  const note = site.footer?.note ?? `© 2026 ${site.name}. All rights reserved.`;
  const copyright = <p className="text-xs text-site-soft">{note}</p>;
  if (template.kit.footer === "centered") {
    return (
      <footer className="site-tone site-tone-dark bg-site-bg text-site-fg">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 py-14 text-center @3xl:px-8">
          <p className={cn(h, "text-3xl")}>{site.name}</p>
          <p className="max-w-md text-sm text-site-soft">{site.tagline}</p>
          <div className="flex flex-wrap justify-center gap-10 text-left">
            {columns.map((col) => (
              <div key={col.id}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-site-primary">{col.title}</p>
                <nav className="flex flex-col gap-2 text-sm">
                  {col.links.map((n) => <SiteLink key={n.id} slug={n.pageSlug} className="hover:text-site-primary">{n.label}</SiteLink>)}
                </nav>
              </div>
            ))}
          </div>
          <p className="text-sm text-site-soft">{site.address} · {site.phone} · {site.hours}</p>
          {copyright}
        </div>
      </footer>
    );
  }
  return (
    <footer className="site-tone site-tone-dark bg-site-bg text-site-fg">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 @3xl:grid-cols-[1.4fr_1fr_1fr_1.2fr] @3xl:px-8">
        <div>
          <p className={cn(h, "text-2xl")}>{site.name}</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-site-soft">{site.description}</p>
        </div>
        {columns.map((col) => (
          <div key={col.id}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-site-primary">{col.title}</p>
            <nav className="mt-4 flex flex-col items-start gap-2 text-sm">
              {col.links.map((n) => <SiteLink key={n.id} slug={n.pageSlug} className="hover:text-site-primary">{n.label}</SiteLink>)}
            </nav>
          </div>
        ))}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-site-primary">Contact</p>
          <ul className="mt-4 space-y-3 text-sm text-site-soft">
            {contact.map(({ icon: I, text }) => (
              <li key={text} className="flex items-start gap-2.5"><I className="mt-0.5 size-4 shrink-0" />{text}</li>
            ))}
            <li className="flex items-start gap-2.5"><Clock className="mt-0.5 size-4 shrink-0" />{site.hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-site-border">
        <div className="mx-auto max-w-6xl px-5 py-5 @3xl:px-8">{copyright}</div>
      </div>
    </footer>
  );
}

const TONE_CLASS: Record<Section["tone"], string> = {
  default: "",
  muted: "site-tone-muted",
  primary: "site-tone-primary",
  dark: "site-tone-dark",
};

export interface SiteRendererProps {
  state: CmsState;
  site: Website;
  page: Page;
  mode: SiteView["mode"];
  onNavigate?: (pageSlug: string) => void;
  selectedSectionId?: string | undefined;
  onSelectSection?: (sectionId: string) => void;
  className?: string;
}

const noop = () => {};

/** The one rendering engine every website uses: template + theme + page sections + module content. */
export function SiteRenderer({ state, site, page, mode, onNavigate, selectedSectionId, onSelectSection, className }: SiteRendererProps) {
  const template = state.templates.find((t) => t.id === site.templateId) ?? state.templates[0];
  if (!template) return null;
  const t = site.theme;
  const style: Record<string, string> = {
    "--sp": t.primary,
    "--sop": contrastOn(t.primary),
    "--ss": t.secondary,
    "--sos": contrastOn(t.secondary),
    "--sa": t.accent,
    "--soa": contrastOn(t.accent),
    "--sb": t.background,
    "--sf": t.text,
    "--site-radius": `${t.radius}px`,
    "--site-heading-font": `"${t.headingFont}", Georgia, serif`,
    "--site-body-font": `"${t.bodyFont}", system-ui, sans-serif`,
  };
  const view: SiteView = {
    state,
    site,
    template,
    pages: state.pages.filter((p) => p.siteId === site.id),
    entries: state.entries.filter((e) => e.siteId === site.id),
    modules: state.modules,
    mode,
    onNavigate: onNavigate ?? noop,
  };
  const sections = page.sections.filter((s) => !s.hidden);
  const firstHero = sections.findIndex((s) => s.type === "hero");
  return (
    <SiteProvider value={view}>
      <div style={style} className={cn("site-root @container flex min-h-full flex-col bg-site-bg font-site-body text-site-fg", className)}>
        <Header currentSlug={page.slug} />
        <main className="flex-1">
          {sections.map((section, i) => {
            const tone = section.type === "banner" && section.tone === "default" ? "primary" : section.tone;
            const selectable = onSelectSection !== undefined;
            return (
              <section
                key={section.id}
                data-section-id={section.id}
                className={cn(
                  "site-tone relative bg-site-bg text-site-fg",
                  TONE_CLASS[tone],
                  selectable && "outline-2 -outline-offset-2 outline-transparent hover:outline-brand/50",
                  selectedSectionId === section.id && "outline-brand hover:outline-brand",
                )}
              >
                {selectable ? <button type="button" aria-label={`Select ${section.defId} section`} className="absolute inset-0 z-20 cursor-pointer" onClick={() => onSelectSection(section.id)} /> : null}
                <SectionBody section={section} first={i === firstHero} />
              </section>
            );
          })}
          {sections.length === 0 ? (
            <div className="mx-auto max-w-xl px-5 py-28 text-center text-site-soft">This page has no sections yet.</div>
          ) : null}
        </main>
        <Footer />
      </div>
    </SiteProvider>
  );
}
