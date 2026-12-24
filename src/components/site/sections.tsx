import { ButtonContent, SectionButtonContent } from "./ButtonContent";
import { contactFields } from "@/lib/cms/contact-form";
import { isBoutique } from "@/lib/cms/starter-templates";
import { BoutiqueHero, BoutiqueCollection } from "./Boutique";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { entriesForSection } from "@/lib/cms/public";
import { createInquiry } from "@/lib/cms/api";
import type { Entry, ModuleDef, Section } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

import { CARD_CLASS, HEADING_CLASS, SPACING_CLASS, SiteLink, buttonClass, formatDate, money, useSite } from "./context";

import { editorAttributes, useSectionElements } from "./visual";

const CONTAINER = "site-section-content mx-auto w-full max-w-6xl px-5 @3xl:px-8";

function Heading({ section, className }: { section: Section; className?: string }) {
  const { template } = useSite();
  const elements = useSectionElements(section);
  const { eyebrow, title, subtitle } = section.props;
  if (!eyebrow && !title && !subtitle) return null;
  const center = template.kit.align === "center";
  return (
    <div className={cn("site-section-copy mb-10 max-w-2xl", center && "mx-auto text-center", className)}>
      {eyebrow ? <p {...elements.text("eyebrow")} className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-site-primary">{eyebrow}</p> : null}
      {title ? <h2 {...elements.text("title")} className={cn(HEADING_CLASS[template.kit.heading], "text-3xl @3xl:text-4xl")}>{title}</h2> : null}
      {subtitle ? <p {...elements.text("subtitle")} className="mt-3 text-base leading-relaxed text-site-soft">{subtitle}</p> : null}
    </div>
  );
}

function SectionButton({ section, className }: { section: Section; className?: string }) {
  const { site } = useSite();
  const elements = useSectionElements(section);
  const label = section.props["buttonLabel"];
  if (!label) return null;
  return (
    <SiteLink {...elements.button} slug={section.props["buttonHref"] ?? "contact"} className={cn(buttonClass(site.theme), className)}>
      <SectionButtonContent section={section} slot="primary">{label}</SectionButtonContent>
    </SiteLink>
  );
}

function Paragraphs({ section, className }: { section: Section; className?: string }) {
  const elements = useSectionElements(section);
  const text = section.props["body"] ?? "";
  return (
    <div {...elements.text("body")} className={cn("site-body-copy space-y-4 whitespace-pre-line leading-relaxed text-site-soft", className)}>
      {text.split("\n\n").map((p, index) => (
        <p key={index}>{p}</p>
      ))}
    </div>
  );
}

function Hero({ section, first }: { section: Section; first: boolean }) {
  const { template, site, editing } = useSite();
  const elements = useSectionElements(section);
  const { eyebrow, title, subtitle, image } = section.props;
  if (isBoutique(template.id)) return <BoutiqueHero section={section} first={first}><SectionButton section={section}/></BoutiqueHero>;
  const h = HEADING_CLASS[template.kit.heading];
  const big = template.kit.heading === "display" || template.kit.heading === "uppercase";
  const titleSize = big ? "text-5xl @3xl:text-7xl leading-[0.98]" : "text-4xl @3xl:text-6xl leading-[1.05]";
  const center = template.kit.align === "center";
  const overlay = section.variant === "overlay";
  const img = image ? (
    <img {...(overlay ? elements.image : elements.framedImage)} src={image} alt={section.props["imageAlt"] ?? ""} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : "auto"} className="size-full object-cover" />
  ) : null;
  const copy = (
    <>
      {eyebrow ? <p {...elements.text("eyebrow")} className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-site-primary">{eyebrow}</p> : null}
      <h1 {...elements.text("title")} className={cn(h, titleSize)}>{title}</h1>
      {subtitle ? <p {...elements.text("subtitle")} className="mt-5 max-w-xl text-lg leading-relaxed text-site-soft">{subtitle}</p> : null}
      <SectionButton section={section} className="mt-8" />
    </>
  );

  if (overlay && img) {
    return (
      <div className="site-tone site-tone-image relative flex min-h-[520px] items-end overflow-hidden bg-site-bg text-site-fg @3xl:min-h-[640px] @3xl:items-center">
        <div className="absolute inset-0">{img}</div>
        <div className={cn("site-hero-shade pointer-events-none absolute inset-0", center ? "bg-site-bg/55" : "bg-linear-to-r from-site-bg/85 via-site-bg/55 to-site-bg/10")} />
        <div className={cn(CONTAINER, "relative py-16", editing && "pointer-events-none [&_[data-editor-id]]:pointer-events-auto")}>
          <div className={cn("site-section-copy max-w-2xl", center && "mx-auto flex flex-col items-center text-center")}>{copy}</div>
        </div>
      </div>
    );
  }
  if (section.variant === "split" && img) {
    return (
      <div className={cn(CONTAINER, "grid items-center gap-10 py-14 @3xl:grid-cols-2 @3xl:py-24")}>
        <div>{copy}</div>
        <div style={elements.imageFrame} className="site-photo-frame aspect-[4/3] overflow-hidden rounded-(--site-radius) shadow-site">{img}</div>
      </div>
    );
  }
  return (
    <div className={cn(CONTAINER, SPACING_CLASS[site.theme.spacing])}>
      <div className="site-section-copy mx-auto flex max-w-3xl flex-col items-center text-center">{copy}</div>
      {img ? <div style={elements.imageFrame} className="site-photo-frame mt-12 aspect-[21/9] overflow-hidden rounded-(--site-radius)">{img}</div> : null}
    </div>
  );
}

function ImageText({ section }: { section: Section }) {
  const { template } = useSite();
  const elements = useSectionElements(section);
  const { eyebrow, title, image } = section.props;
  const left = section.variant === "image-left";
  return (
    <div className={cn("grid items-center gap-10", image && "@3xl:grid-cols-2 @3xl:gap-16")}>
      {image ? (
        <div style={elements.imageFrame} className={cn("site-photo-frame aspect-[4/3] overflow-hidden rounded-(--site-radius)", !left && "@3xl:order-2")}>
          <img {...elements.framedImage} src={image} alt={section.props["imageAlt"] ?? ""} loading="lazy" className="size-full object-cover" />
        </div>
      ) : null}
      <div className={cn(!image && "max-w-3xl")}>
        {eyebrow ? <p {...elements.text("eyebrow")} className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-site-primary">{eyebrow}</p> : null}
        <h2 {...elements.text("title")} className={cn(HEADING_CLASS[template.kit.heading], "text-3xl @3xl:text-4xl")}>{title}</h2>
        <Paragraphs section={section} className="mt-5" />
        <SectionButton section={section} className="mt-7" />
      </div>
    </div>
  );
}

function Stats({ section }: { section: Section }) {
  const elements = useSectionElements(section);
  const { template } = useSite();
  return (
    <div className="grid grid-cols-2 gap-8 @3xl:grid-cols-4">
      {section.items.map((item, i) => (
        <div key={i} {...elements.card(i)} className={cn("site-section-copy", template.kit.align === "center" && "text-center")}>
          <p {...elements.item(i, "title")} className={cn(HEADING_CLASS[template.kit.heading], "text-4xl text-site-primary @3xl:text-5xl")}>{item.title}</p>
          <p {...elements.item(i, "text")} className="mt-2 text-sm text-site-soft">{item.text}</p>
        </div>
      ))}
    </div>
  );
}

function Features({ section }: { section: Section }) {
  const elements = useSectionElements(section);
  const { template } = useSite();
  return (
    <>
      <Heading section={section} />
      <div className="grid gap-6 @3xl:grid-cols-3">
        {section.items.map((item, i) => (
          <div key={i} {...elements.card(i)} className={cn(CARD_CLASS[template.kit.card], "rounded-(--site-radius) p-7")}>
            <p className="text-sm font-semibold text-site-primary">{String(i + 1).padStart(2, "0")}</p>
            <h3 {...elements.item(i, "title")} className={cn(HEADING_CLASS[template.kit.heading], "mt-3 text-xl")}>{item.title}</h3>
            <p {...elements.item(i, "text")} className="mt-2 text-sm leading-relaxed text-site-soft">{item.text}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function Faq({ section }: { section: Section }) {
  const elements = useSectionElements(section);
  const { editing } = useSite();
  return (
    <div className="mx-auto max-w-3xl">
      <Heading section={section} />
      <div className="divide-y divide-site-border border-y border-site-border">
        {section.items.map((item, i) => (
          <details key={i} {...elements.card(i)} open={editing || undefined} className="group py-5">
            <summary {...elements.item(i, "title")} className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {item.title}
              <span className="text-xl text-site-primary transition group-open:rotate-45">+</span>
            </summary>
            <p {...elements.item(i, "text")} className="mt-3 leading-relaxed text-site-soft">{item.text}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

function Cta({ section }: { section: Section }) {
  const elements = useSectionElements(section);
  const { template } = useSite();
  const inner = (
    <div className="site-section-copy flex flex-col items-start justify-between gap-6 @3xl:flex-row @3xl:items-center">
      <div className="max-w-2xl">
        <h2 {...elements.text("title")} className={cn(HEADING_CLASS[template.kit.heading], "text-3xl @3xl:text-4xl")}>{section.props["title"]}</h2>
        {section.props["subtitle"] ? <p {...elements.text("subtitle")} className="mt-3 text-site-soft">{section.props["subtitle"]}</p> : null}
      </div>
      <SectionButton section={section} className="shrink-0" />
    </div>
  );
  if (section.variant === "boxed") {
    return <div className="rounded-(--site-radius) border border-site-border p-8 @3xl:p-12">{inner}</div>;
  }
  return inner;
}

function Contact({ section }: { section: Section }) {
  const { site, mode, state, editing } = useSite();
  const [sent, setSent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [pending,setPending] = useState(false);
  const forms = state.forms.filter(item => item.siteId === site.id);
  const form = forms.find(item => section.props["formId"] ? item.id === section.props["formId"] : item.slug === (section.props["formSlug"] ?? "contact"));
  if (!form?.enabled && (forms.length || section.props["formId"] || (section.props["formSlug"] ?? "contact") !== "contact")) return <p>Form unavailable</p>;
  const fieldCls = "w-full rounded-(--site-radius) border border-site-border bg-site-bg px-4 py-3 text-sm outline-hidden focus:border-site-primary";
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || sent || honeypot) return;
    if (mode === "preview") { toast("Submissions are disabled in preview"); return; }
    const element = event.currentTarget;
    const values = new FormData(element);
    const data: Record<string,string> = {};
    const body=new FormData();
    for (const field of fields) {
      const value=values.get("answer-"+field.id);
      if(field.type==="file") {
        if(value instanceof File && value.size) body.set(field.id,value);
      } else data[field.id]=typeof value==="string"?value:"";
    }
    body.set("siteId",site.id);
    body.set("formId",form?.id ?? "contact");
    body.set("website",honeypot);
    body.set("data",JSON.stringify(data));
    setPending(true);
    try {
      const result = await createInquiry(body);
      if (!result) throw new Error("Missing confirmation");
      setSent(true);
      element.reset();
    } catch {
      toast.error("Message not sent. Check the fields and try again.");
    } finally {
      setPending(false);
    }
  };
  const details = [
    { icon: MapPin, text: site.address },
    { icon: Phone, text: site.phone },
    { icon: Mail, text: site.email },
    { icon: Clock, text: site.hours },
  ];
  const fields = form?.fields ?? contactFields;
  const design = site.theme.design?.contact;
  return (
    <div data-input-style={design?.fieldStyle ?? "outline"} className="contact-layout grid gap-12 @3xl:grid-cols-2">
      <div>
        <Heading section={section} className="mx-0 mb-8 text-left" />
        <ul className="space-y-4">
          {details.filter(row=>row.text).map(({ icon: I, text }) => (
            <li key={text} className="flex items-start gap-3 text-site-soft">
              <I className="mt-0.5 size-5 shrink-0 text-site-primary" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
        {isBoutique(site.templateId)?<>
          <div className="mt-6 flex flex-wrap gap-5 underline underline-offset-4">
            {site.address?<a href={"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(site.address)}><SectionButtonContent section={section} slot="directions">Get Directions</SectionButtonContent></a>:null}
            {site.phone?<><a href={"tel:"+site.phone}><SectionButtonContent section={section} slot="phone">Call Now</SectionButtonContent></a><a href={"https://wa.me/"+site.phone.replace(/\D/g,"")}><SectionButtonContent section={section} slot="whatsapp">WhatsApp</SectionButtonContent></a></>:null}
          </div>
          {site.address&&mode==="live"?<iframe sandbox="allow-scripts allow-popups" title="Café location" loading="lazy" className="mt-6 h-64 w-full" src={"https://maps.google.com/maps?output=embed&q="+encodeURIComponent(site.address)}/>:null}
        </>:null}
      </div>
      <form onSubmit={submit} inert={editing} className="space-y-4">
        <input tabIndex={-1} autoComplete="off" name="website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="hidden" aria-hidden="true" />
        {fields.map((f) => (
          <label key={f.id} className="block text-sm font-medium">
            {f.label}{f.required ? " *" : ""}
            {f.type === "longtext" ? (
              <textarea required={f.required} name={"answer-" + f.id} rows={5} className={cn(fieldCls, "mt-1.5")} />
            ) : f.type === "select" ? (
              <select required={f.required} name={"answer-" + f.id} className={cn(fieldCls, "mt-1.5")}>
                <option value="">Select</option>
                {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input accept={f.type==="file"?"image/jpeg,image/png,image/webp,application/pdf":undefined} required={f.required} pattern={f.type === "phone" ? "(?=(?:[^0-9]*[0-9]){6})[+0-9 .\\(\\)\\-]{6,30}" : undefined} type={f.type === "phone" ? "tel" : f.type} name={"answer-" + f.id} className={cn(fieldCls, "mt-1.5")} />
            )}
          </label>
        ))}
        <button type="submit" disabled={sent || pending} className={cn(buttonClass(site.theme),design?.fullButton && "w-full")}>
          <ButtonContent icon={section.props["icon.submit"] ?? design?.actionIcon} position={section.props["icon.submit.position"] ?? design?.actionIconPosition}>{pending ? "Sending…" : sent ? (form?.successMessage ?? "Thank you") : (form?.submitLabel ?? "Send message")}</ButtonContent>
        </button>
      </form>
    </div>
  );
}

// ---- Collections: sections that show a content module's published entries ----

function entryAttributes(editing: boolean | undefined, entry: Entry, field?: string) {
  return editorAttributes(editing, { scope: "entry", id: entry.id, ...(field ? { field } : {}) });
}

function str(entry: Entry, ...keys: string[]): string {
  for (const k of keys) {
    const v = entry.data[k];
    if (typeof v === "string" && v) return v;
  }
  return "";
}

function metaOf(entry: Entry): string {
  const price = entry.data["price"] ?? entry.data["amount"];
  if (typeof price === "number") return money(price);
  const date = str(entry, "date");
  return date ? formatDate(date) : "";
}

function CollectionButton({ section }: { section: Section }) {
  if (!section.props["buttonLabel"]) return null;
  return (
    <div className="mt-10">
      <SectionButton section={section} />
    </div>
  );
}

function Cards({ items }: { items: Entry[] }) {
  const { template, editing } = useSite();
  const h = HEADING_CLASS[template.kit.heading];
  return (
    <div className="grid gap-6 @xl:grid-cols-2 @4xl:grid-cols-3">
      {items.map((en) => {
        const image = str(en, "image");
        const meta = metaOf(en);
        const sub = str(en, "role", "client", "category", "author", "location", "duration");
        return (
          <article key={en.id} {...entryAttributes(editing, en)} className={cn(CARD_CLASS[template.kit.card], "flex flex-col overflow-hidden rounded-(--site-radius)")}>
            {image ? <img {...entryAttributes(editing, en, "image")} src={image} alt={str(en, "title")} loading="lazy" className="aspect-[4/3] w-full object-cover" /> : null}
            <div className="flex flex-1 flex-col p-6">
              {meta || sub ? (
                <p className="mb-2 flex flex-wrap items-center gap-x-2 text-xs font-semibold uppercase tracking-wider text-site-primary">
                  {meta ? <span>{meta}</span> : null}
                  {meta && sub ? <span className="text-site-border">/</span> : null}
                  {sub ? <span>{sub}</span> : null}
                </p>
              ) : null}
              <h3 {...entryAttributes(editing, en, "title")} className={cn(h, "text-xl")}>{str(en, "title")}</h3>
              <p {...entryAttributes(editing, en, str(en, "excerpt") ? "excerpt" : "body")} className="mt-2 text-sm leading-relaxed text-site-soft">{str(en, "excerpt", "body")}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function List({ items }: { items: Entry[] }) {
  const { template, editing } = useSite();
  return (
    <div className="divide-y divide-site-border border-y border-site-border">
      {items.map((en) => {
        const date = str(en, "date");
        const [day = "", month = ""] = date ? formatDate(date).split(" ") : [];
        const side = str(en, "hours", "category", "location");
        return (
          <article key={en.id} {...entryAttributes(editing, en)} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-1 py-5 @3xl:grid-cols-[auto_minmax(0,1fr)_auto] @3xl:items-center">
            {date ? (
              <div className="flex size-14 flex-col items-center justify-center rounded-(--site-radius) bg-site-primary text-site-on-primary">
                <span className="text-lg font-bold leading-none">{day}</span>
                <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider">{month}</span>
              </div>
            ) : (
              <div className="mt-2 size-2 rounded-full bg-site-primary" />
            )}
            <div className="min-w-0">
              <h3 {...entryAttributes(editing, en, "title")} className={cn(HEADING_CLASS[template.kit.heading], "text-lg")}>{str(en, "title")}</h3>
              {str(en, "body") ? <p {...entryAttributes(editing, en, "body")} className="mt-1 text-sm leading-relaxed text-site-soft">{str(en, "body")}</p> : null}
            </div>
            {side ? <p className="col-start-2 text-sm font-semibold text-site-primary @3xl:col-start-3 @3xl:text-right">{side}</p> : null}
          </article>
        );
      })}
    </div>
  );
}

function Menu({ items }: { items: Entry[] }) {
  const { template, editing } = useSite();
  const h = HEADING_CLASS[template.kit.heading];
  const groups = new Map<string, Entry[]>();
  for (const en of items) {
    const key = str(en, "category") || "Menu";
    groups.set(key, [...(groups.get(key) ?? []), en]);
  }
  return (
    <div className="grid gap-x-16 gap-y-12 @3xl:grid-cols-2">
      {[...groups.entries()].map(([group, list]) => (
        <div key={group}>
          <h3 className={cn(h, "mb-5 border-b border-site-border pb-3 text-2xl text-site-primary")}>{group}</h3>
          <ul className="space-y-5">
            {list.map((en) => {
              const image = str(en, "image");
              return (
                <li key={en.id} {...entryAttributes(editing, en)} className="flex items-start gap-4">
                  {image ? <img {...entryAttributes(editing, en, "image")} src={image} alt="" loading="lazy" className="size-16 shrink-0 rounded-(--site-radius) object-cover" /> : null}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-3">
                      <span {...entryAttributes(editing, en, "title")} className={cn(h, "text-lg")}>{str(en, "title")}</span>
                      <span className="min-w-4 flex-1 border-b border-dotted border-site-border" />
                      <span className="shrink-0 font-semibold">{metaOf(en)}</span>
                    </div>
                    <p {...entryAttributes(editing, en, "body")} className="mt-1 text-sm text-site-soft">{str(en, "body")}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function People({ items }: { items: Entry[] }) {
  const { template, editing } = useSite();
  return (
    <div className="grid grid-cols-2 gap-6 @3xl:grid-cols-3 @5xl:grid-cols-4">
      {items.map((en) => {
        const name = str(en, "title");
        const image = str(en, "image");
        const initials = name.split(" ").map((p) => p[0] ?? "").join("").slice(0, 2);
        return (
          <article key={en.id} {...entryAttributes(editing, en)} className={cn(CARD_CLASS[template.kit.card], "rounded-(--site-radius) p-6 text-center")}>
            {image ? (
              <img {...entryAttributes(editing, en, "image")} src={image} alt={name} loading="lazy" className="mx-auto size-20 rounded-full object-cover" />
            ) : (
              <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-site-primary text-xl font-semibold text-site-on-primary">{initials}</div>
            )}
            <h3 {...entryAttributes(editing, en, "title")} className={cn(HEADING_CLASS[template.kit.heading], "mt-4 text-lg")}>{name}</h3>
            <p {...entryAttributes(editing, en, "role")} className="text-sm font-medium text-site-primary">{str(en, "role")}</p>
            {str(en, "body") ? <p {...entryAttributes(editing, en, "body")} className="mt-2 text-sm leading-relaxed text-site-soft">{str(en, "body")}</p> : null}
          </article>
        );
      })}
    </div>
  );
}

function Logos({ items }: { items: Entry[] }) {
  const { template, editing } = useSite();
  return (
    <div className="grid grid-cols-2 gap-4 @3xl:grid-cols-3 @5xl:grid-cols-6">
      {items.map((en) => (
        <div key={en.id} {...entryAttributes(editing, en)} className="flex h-20 items-center justify-center rounded-(--site-radius) border border-site-border px-4 text-center">
          <span {...entryAttributes(editing, en, "title")} className={cn(HEADING_CLASS[template.kit.heading], "text-sm text-site-soft")}>{str(en, "title")}</span>
        </div>
      ))}
    </div>
  );
}

function PreviewNote({ children }: { children: string }) {
  return <p className="rounded-(--site-radius) border border-dashed border-site-border p-6 text-center text-sm text-site-soft">{children}</p>;
}

function Collection({ section, module }: { section: Section; module: ModuleDef | undefined }) {
  const { site, entries, mode } = useSite();
  if (!module) return mode === "preview" ? <PreviewNote>Choose a content source for this section.</PreviewNote> : null;
  const enabled = site.modules.includes(module.id);
  if (!enabled) {
    return mode === "preview" ? <PreviewNote>{`${module.name} is turned off for this website, so visitors will not see this section. Its content is kept.`}</PreviewNote> : null;
  }
  const items = entriesForSection(section, site, entries, mode === "preview");
  if (items.length === 0) {
    if(isBoutique(site.templateId)&&mode==="live") return <p>New additions coming soon.</p>;
    return mode === "preview" ? <PreviewNote>{`No published ${module.name.toLowerCase()} yet. Add some from the dashboard.`}</PreviewNote> : null;
  }
  const body =
    (isBoutique(site.templateId) && section.variant==="menu") || section.variant==="gallery"
      ? <BoutiqueCollection section={section} layout={section.props["galleryLayout"] ?? (isBoutique(site.templateId) ? "editorial" : "grid")} items={items} gallery={section.variant==="gallery"} limited={Boolean(section.props["limit"])}/>
    : section.variant === "list" ? <List items={items} />
    : section.variant === "menu" ? <Menu items={items} />
    : section.variant === "people" ? <People items={items} />
    : section.variant === "logos" ? <Logos items={items} />
    : <Cards items={items} />;
  return (
    <>
      <Heading section={section} />
      {body}
      <CollectionButton section={section} />
    </>
  );
}

export function SectionBody({ section, first }: { section: Section; first: boolean }) {
  const { site, modules } = useSite();
  const elements = useSectionElements(section);
  if (section.type === "hero") return <Hero section={section} first={first} />;
  if (section.type === "banner") {
    return <div className={cn(CONTAINER, "site-section-copy py-2.5 text-center text-sm font-medium")}><span {...elements.text("title")}>{section.props["title"]}</span></div>;
  }
  const inner =
    section.type === "imageText" ? <ImageText section={section} />
    : section.type === "stats" ? <Stats section={section} />
    : section.type === "features" ? <Features section={section} />
    : section.type === "faq" ? <Faq section={section} />
    : section.type === "cta" ? <Cta section={section} />
    : section.type === "contact" ? <Contact section={section} />
    : section.type === "collection" ? <Collection section={section} module={modules.find((m) => m.id === section.props["source"])} />
    : (
      <div className="max-w-3xl">
        {section.props["title"] ? <Heading section={section} className="mx-0 mb-5 text-left" /> : null}
        <Paragraphs section={section} className="text-lg" />
      </div>
    );
  return <div className={cn(CONTAINER, SPACING_CLASS[site.theme.spacing])}>{inner}</div>;
}
