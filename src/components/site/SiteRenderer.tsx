import { ButtonContent } from "./ButtonContent";
import { layoutFor, type DesignPart } from "@/lib/cms/design";
import { partStyle } from "./part-style";
import "./part-design.css";
import "./theme-settings.css";
import { scaleVariables } from "@/lib/cms/theme-settings";
import { isBoutique } from "@/lib/cms/starter-templates";
import { Coffee, Clock, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { useEffect, useState } from "react";

import type { CmsState, NavItem, Page, Section, Website } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

import { HEADING_CLASS, SiteLink, SiteProvider, buttonClass, contrastOn, useSite, type SiteView } from "./context";
import { SectionBody } from "./sections";
import { sectionBackground } from "@/lib/cms/visual";
import { editorAttributes, sectionAttributes } from "./visual";

function visibleNav(site: Website, pages: Page[], mode: SiteView["mode"]) {
  const allowed = new Set(pages.filter(page => mode === "preview" || page.status === "published").map(page => page.slug));
  function visible(items:NavItem[]):NavItem[] {
    return items.filter(item => item.visible && allowed.has(item.pageSlug)).map(item => ({...item,children:visible(item.children ?? [])}));
  }
  return visible(site.nav);
}

function containsPage(item:NavItem, slug:string):boolean {
  return item.pageSlug===slug || Boolean(item.children?.some(child=>containsPage(child,slug)));
}

function MenuLink({item, currentSlug, floating=false, linkStyle}: {item:NavItem; currentSlug:string; floating?:boolean; linkStyle:string}) {
  const { editing } = useSite();
  const attributes = editorAttributes(editing, { scope: "nav", id: item.id });
  const current=item.pageSlug===currentSlug;
  const link = <SiteLink {...attributes} aria-current={current?"page":undefined} slug={item.pageSlug} className={cn("site-nav-link",linkStyle,current && "current-page")}><span className="site-nav-label">{item.label}</span></SiteLink>;
  if (!item.children?.length) return link;
  return <details className="relative">
    <summary data-editor-disclosure={editing || undefined} className={cn("site-nav-link",linkStyle, "cursor-pointer list-none",containsPage(item,currentSlug) && "current-page")}>
      <span className="site-nav-label">
        {editing ? <><span {...attributes}>{item.label}</span> <span aria-label="Toggle submenu">▾</span></> : <>{item.label} ▾</>}
      </span>
    </summary>
    <div className={cn("flex flex-col gap-2 border-l border-site-border bg-site-bg p-3",floating && "absolute top-full z-30 max-h-[65vh] min-w-52 overflow-auto rounded-(--site-radius) border shadow-lg")}>
      {link}
      {item.children.map(child => <MenuLink currentSlug={currentSlug} key={child.id} item={child} linkStyle="block py-1 text-left text-sm"/>)}
    </div>
  </details>;
}

function Logo({ centered = false, onEdit }: { centered?: boolean; onEdit?: (() => void) | undefined }) {
  const { site, template, editing } = useSite();
  const boutique = isBoutique(template.id);
  const design = site.theme.design?.header;
  const initials = site.name.split(" ").map(word => word[0] ?? "").join("").slice(0, 2).toUpperCase();
  const className = cn("flex min-w-0 max-w-full items-center gap-3 text-left", centered && "flex-col gap-2 text-center", boutique && "font-site-heading text-3xl");
  const content = <>
    {site.theme.logoUrl
      ? <img src={site.theme.logoUrl} alt="" style={{height:design?.logoHeight}} className="h-10 max-w-28 shrink-0 object-contain" />
      : boutique ? <Coffee strokeWidth={1.3} className="shrink-0" />
      : <span className="flex size-10 shrink-0 items-center justify-center rounded-(--site-radius) bg-site-primary text-sm font-bold text-site-on-primary">{initials}</span>}
    <span className={site.theme.logoUrl && design?.hideName ? "sr-only" : "min-w-0"}>
      <span className={cn("block truncate leading-tight", !boutique && HEADING_CLASS[template.kit.heading], !boutique && (centered ? "text-3xl" : "text-lg"))}>{site.name}</span>
      {layoutFor("header",site.theme,template.kit) === "topbar" || centered ? <span className="block truncate text-xs text-site-soft">{site.tagline}</span> : null}
    </span>
  </>;
  const attributes = editorAttributes(editing, { scope: "header", id: site.id });
  if (onEdit) return <button type="button" {...attributes} className={className} onClick={onEdit} title="Edit header">{content}</button>;
  return <SiteLink {...attributes} slug="home" className={className}>{content}</SiteLink>;
}

function Header({ currentSlug, onEdit }: { currentSlug: string; onEdit: (() => void) | undefined }) {
  const { site, template, pages, mode } = useSite();
  const [open, setOpen] = useState(false);
  const nav = visibleNav(site, pages, mode);
  const boutique=isBoutique(template.id);
  const [scrolled,setScrolled]=useState(false);
  useEffect(()=>{
    if(!boutique||mode!=="live")return;
    function update(){setScrolled(window.scrollY>24)}
    update();
    window.addEventListener("scroll",update);
    return ()=>window.removeEventListener("scroll",update);
  },[boutique,mode]);
  const design = site.theme.design?.header;
  const kit = { ...template.kit, header: layoutFor("header",site.theme,template.kit) };
  const action = design?.actionLabel ?? (boutique ? "Visit Us" : "Contact us");
  const actionContent = <ButtonContent icon={design?.actionIcon} position={design?.actionIconPosition}>{action}</ButtonContent>;
  const target = pages.find(item => (design?.actionPageId ? item.id === design.actionPageId : item.slug === "contact") && (mode === "preview" || item.status === "published"));
  const showAction = target && action.trim() && (kit.header === "classic" || (boutique && !design?.layout && (design?.actionPageId || nav.some(item=>item.pageSlug==="contact"))));
  const linkClass = kit.heading === "uppercase" || kit.header === "centered" ? "text-xs font-semibold uppercase tracking-[0.16em]" : "text-sm font-medium";
  const desktopLinks = nav.map(item => <MenuLink currentSlug={currentSlug} key={item.id} item={item} floating linkStyle={linkClass}/>);
  const mobileLinks = nav.map(item => <MenuLink currentSlug={currentSlug} key={item.id} item={item} linkStyle="py-2 text-left text-base font-medium"/>);
  const toggle = (
    <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} data-editor-disclosure={mode === "preview" || undefined} onClick={() => setOpen((v) => !v)} className="flex size-10 items-center justify-center rounded-(--site-radius) border border-site-border @4xl:hidden">
      {open ? <X className="size-5" /> : <Menu className="size-5" />}
    </button>
  );
  return (
    <header data-header-hover={design?.headerHover ?? "none"} data-active-link={design?.activeLink ?? "underline"} data-header-layout={kit.header} style={partStyle(design)} data-solid={open||scrolled} className={cn("site-tone relative z-10 bg-site-bg text-site-fg", kit.header !== "minimal" && "border-b border-site-border")}>
      {kit.header === "topbar" && (site.phone || site.email || site.hours) ? (
        <div className="site-tone site-tone-dark bg-site-bg text-site-fg">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-5 py-2 text-xs @3xl:px-8">
            {site.phone ? <span className="flex items-center gap-1.5"><Phone className="size-3.5" />{site.phone}</span> : null}
            {site.email ? <span className="flex items-center gap-1.5"><Mail className="size-3.5" />{site.email}</span> : null}
            {site.hours ? <span className="flex items-center gap-1.5 @3xl:ml-auto"><Clock className="size-3.5" />{site.hours}</span> : null}
          </div>
        </div>
      ) : null}
      {kit.header === "centered" ? (
        <div className="mx-auto max-w-6xl px-5 @3xl:px-8">
          <div className="relative flex items-center justify-center px-12 py-6 @4xl:px-0">
            <Logo centered onEdit={onEdit} />
            <div className="absolute right-0">{toggle}</div>
          </div>
          <nav className="hidden items-center flex-wrap justify-center gap-8 border-t border-site-border py-3.5 @4xl:flex">{desktopLinks}</nav>
        </div>
      ) : (
        <div className={cn("mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 @3xl:px-8", kit.header === "minimal" ? "py-6" : "py-4")}>
          <Logo onEdit={onEdit} />
          <div className="flex min-w-0 items-center justify-end gap-4 @4xl:max-w-[65cqw]">
            <nav className="hidden flex-wrap items-center justify-end gap-x-6 gap-y-2 @4xl:flex">{desktopLinks}</nav>
            {showAction ? <SiteLink slug={target.slug} className={cn(boutique && !design?.layout ? "border border-current" : buttonClass(site.theme), "hidden items-center gap-2 max-w-44 px-4 py-2 text-sm @4xl:inline-flex")}>{actionContent}</SiteLink> : null}
            {toggle}
          </div>
        </div>
      )}
      {open ? (
        <nav className="flex flex-col gap-1 border-t border-site-border px-5 py-3 @4xl:hidden">{mobileLinks}
          {showAction ? <SiteLink slug={target.slug} className={cn(buttonClass(site.theme), "mt-2 inline-flex items-center gap-2 self-start px-4 py-2 text-sm")}>{actionContent}</SiteLink> : null}
        </nav>
      ) : null}
    </header>
  );
}

function Footer() {
  const { site, template, pages, mode, editing } = useSite();
  const nav = visibleNav(site, pages, mode);
  const h = HEADING_CLASS[template.kit.heading];
  const contact = [
    { key: "address", icon: MapPin, text: site.footer?.address ?? site.address },
    { key: "phone", icon: Phone, text: site.footer?.phone ?? site.phone },
    { key: "email", icon: Mail, text: site.footer?.email ?? site.email },
  ];
  const columns = site.footer?.columns?.length ? site.footer.columns : [{ id: "default", title: "Quick links", links: nav.map((n) => ({ id: n.id, label: n.label, pageSlug: n.pageSlug })) }];
  const note = site.footer?.note ?? `© 2026 ${site.name}. All rights reserved.`;
  const field = (id: string, key?: string) => editorAttributes(editing, { scope: "footer", id, ...(key ? { field: key } : {}) });
  const linkAttributes = (id: string, column: string) => site.footer?.columns.length
    ? field(id, column)
    : editorAttributes(editing, { scope: "nav", id });
  const copyright = <p {...field("note")} className="text-xs text-site-soft">{note}</p>;
  const design = site.theme.design?.footer;
  const layout = layoutFor("footer",site.theme,template.kit);
  const logoUrl = design?.logoUrl || site.theme.logoUrl;
  const placement = design?.logoPosition ?? (layout === "centered" ? "top" : "brand");
  const alignment = design?.logoAlign ?? (layout === "centered" ? "center" : "left");
  const inline = placement === "inline" && design?.showLogo && Boolean(logoUrl);
  const name = <p className={cn(h, "min-w-0", layout === "centered" ? "text-3xl" : "text-2xl")}>{site.name}</p>;
  const logo = design?.showLogo && logoUrl ? (
    <div data-logo-position={placement} className={cn("col-span-full flex w-full min-w-0",
      alignment === "center" ? "justify-center" : alignment === "right" ? "justify-end" : "justify-start",
      inline ? "items-center gap-3" : layout !== "centered" && placement !== "top" && "mb-3")}>
      <img style={{height:design.logoHeight ?? 48}} className={cn("object-contain", inline ? "max-w-[35%] shrink-0" : "max-w-full")} src={logoUrl} alt="" />
      {inline ? name : null}
    </div>
  ) : null;
  const networks = Object.entries(site.social).filter(([,url])=>/^https?:\/\//i.test(url));
  const social = (design?.showSocial ?? isBoutique(site.templateId)) && networks.length ? <div className="flex flex-wrap gap-4 text-sm">
    {networks.map(([network,url])=><a key={network} className="capitalize hover:underline" href={url}>{network}</a>)}
  </div> : null;
  if (layout === "centered") {
    return (
      <footer data-footer-layout={layout} style={partStyle(design)} className="site-tone site-tone-dark bg-site-bg text-site-fg">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 py-14 text-center @3xl:px-8">
          {placement === "top" ? logo : null}
          {inline ? logo : name}
          {placement === "brand" ? logo : null}
          <p {...field("bio")} className="max-w-md text-sm text-site-soft">{site.footer?.bio ?? site.tagline}</p>
          <div className="flex flex-wrap justify-center gap-10 text-left">
            {columns.map((col) => (
              <div key={col.id}>
                <p {...(site.footer?.columns.length ? field(col.id, "title") : {})} className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-site-primary">{col.title}</p>
                <nav className="flex flex-col gap-2 text-sm">
                  {col.links.map((n) => <SiteLink key={n.id} {...linkAttributes(n.id, col.id)} slug={n.pageSlug} className="hover:text-site-primary">{n.label}</SiteLink>)}
                </nav>
              </div>
            ))}
          </div>
          <p className="text-sm text-site-soft">{[...contact, { key: "hours", text: site.footer?.hours ?? site.hours }].filter(row => row.text).map(({ key, text }, index) => (
            <span key={key}>{index > 0 ? " · " : null}<span {...field(key)}>{text}</span></span>
          ))}</p>
          {social}
          {placement === "bottom" ? logo : null}
          {copyright}
        </div>
      </footer>
    );
  }
  return (
    <footer data-footer-layout={layout} style={partStyle(design)} className="site-tone site-tone-dark bg-site-bg text-site-fg">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 @3xl:grid-cols-[1.4fr_1fr_1fr_1.2fr] @3xl:px-8">
        {placement === "top" ? logo : null}
        <div className="min-w-0 footer-brand">
          {placement === "brand" ? logo : null}
          {inline ? logo : name}
          <p {...field("bio")} className="mt-3 max-w-sm text-sm leading-relaxed text-site-soft">{site.footer?.bio ?? (isBoutique(site.templateId) ? "Made for slow mornings and beautiful evenings." : site.description)}</p>
        </div>
        {columns.map((col) => (
          <div key={col.id}>
            <p {...(site.footer?.columns.length ? field(col.id, "title") : {})} className="text-xs font-semibold uppercase tracking-[0.16em] text-site-primary">{col.title}</p>
            <nav className="mt-4 flex flex-col items-start gap-2 text-sm">
              {col.links.map((n) => <SiteLink key={n.id} {...linkAttributes(n.id, col.id)} slug={n.pageSlug} className="hover:text-site-primary">{n.label}</SiteLink>)}
            </nav>
          </div>
        ))}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-site-primary">Contact</p>
          <ul className="mt-4 space-y-3 text-sm text-site-soft">
            {contact.filter(row => row.text).map(({ key, icon: I, text }) => (
              <li key={key} {...field(key)} className="flex items-start gap-2.5"><I className="mt-0.5 size-4 shrink-0" />{text}</li>
            ))}
            {(site.footer?.hours ?? site.hours) ? <li {...field("hours")} className="flex items-start gap-2.5"><Clock className="mt-0.5 size-4 shrink-0" />{site.footer?.hours ?? site.hours}</li> : null}
          </ul>
        </div>
        {social}
      </div>
      <div className="border-t border-site-border">
        <div className="mx-auto max-w-6xl px-5 py-5 @3xl:px-8">{placement === "bottom" ? logo : null}{copyright}</div>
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
  previewPart?: DesignPart;
  onEditHeader?: () => void;
  onNavigate?: (pageSlug: string) => void;
  editing?: boolean;
  selectedSectionId?: string | undefined;
  onSelectSection?: (sectionId: string) => void;
  className?: string;
}

const noop = () => {};

/** The one rendering engine every website uses: template + theme + page sections + module content. */
export function SiteRenderer({ state, site, page, mode, previewPart, onNavigate, onEditHeader, editing, selectedSectionId, onSelectSection, className }: SiteRendererProps) {
  const template = state.templates.find((t) => t.id === site.templateId) ?? state.templates[0];
  if (!template) return null;
  const t = site.theme;
  const style: Record<string, string> = {
    ...scaleVariables(t),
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
    editing,
    onNavigate: onNavigate ?? noop,
  };
  const part = mode === "preview" ? previewPart : undefined;
  const sections = page.sections.filter((s) => !s.hidden && (part !== "contact" || s.type === "contact"));
  const customHeader = Object.keys(t.design?.header ?? {}).some(
    (key) => key !== "activeLink" && key !== "headerHover" && key !== "underlineThickness",
  );
  const firstHero = sections.findIndex((s) => s.type === "hero");
  return (
    <SiteProvider value={view}>
      <div data-scale={Object.keys(t.scale ?? {}).join(" ")} data-cafe={isBoutique(template.id)?template.id:undefined} data-overlay={!part && !customHeader && sections[0]?.type==="hero"&&sections[0].variant==="overlay"} data-mode={mode} style={style} className={cn("site-root @container flex min-h-full flex-col bg-site-bg font-site-body text-site-fg", className)}>
        {!part || part === "header" ? <Header onEdit={onEditHeader} key={page.slug} currentSlug={page.slug} /> : null}
        {!part || part === "contact" ? <main className="flex-1">
          {sections.map((section, i) => {
            const tone = section.type === "banner" && section.tone === "default" ? "primary" : section.tone;
            const selectable = onSelectSection !== undefined;
            const attributes = sectionAttributes(editing, section, { kind: "section" });
            const { paddingInline, paddingBlock, ...sectionStyle } = attributes.style;
            return (
              <section
                key={section.id}
                data-section-id={section.id}
                data-section-type={section.type}
                data-contact-layout={section.type === "contact" ? layoutFor("contact", t, template.kit) : undefined}
                {...attributes}
                data-section-alignment={sectionStyle.textAlign}
                style={{
                  ...(section.type === "contact" ? partStyle(t.design?.contact) : {}),
                  ...sectionStyle,
                  ...sectionBackground(section),
                  ...Object.fromEntries([
                    ...(paddingInline === undefined ? [] : [["--section-px", paddingInline]]),
                    ...(paddingBlock === undefined ? [] : [["--section-py", paddingBlock]]),
                  ]),
                }}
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
        </main> : null}
        {!part || part === "footer" ? <Footer /> : null}
      </div>
    </SiteProvider>
  );
}
