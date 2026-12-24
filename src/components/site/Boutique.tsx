import { motionValue } from "@/lib/cms/motion-options";
import { galleryLayouts, photoTitleStyle } from "@/lib/cms/gallery-layouts";
import { isBoutique } from "@/lib/cms/starter-templates";
import { photoTitleElement, sectionStyle } from "@/lib/cms/visual";
import { SectionButtonContent } from "./ButtonContent";
import { ArrowDown, ChevronLeft, ChevronRight, Leaf, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import type { Entry, Section } from "@/lib/cms/types";
import { SiteLink, useSite } from "./context";
import { editorAttributes, useSectionElements } from "./visual";
import "./boutique.css";

export function BoutiqueHero({
  section,
  children,
  first,
}: {
  section: Section;
  children: ReactNode;
  first: boolean;
}) {
  const { pages, mode, editing } = useSite();
  const elements = useSectionElements(section);
  const { title, subtitle, eyebrow, image, imageAlt } = section.props;
  const split = title?.indexOf(". ") ?? -1;
  const gallery = pages.find(
    (page) => page.slug === "gallery" && (mode === "preview" || page.status === "published"),
  );
  return (
    <div className={"boutique-hero " + section.variant}>
      {image ? (
        <div className="boutique-photo" style={elements.imageFrame}>
          <img
            {...elements.framedImage}
            src={image}
            alt={imageAlt ?? ""}
            loading={first ? "eager" : "lazy"}
            className="size-full object-cover"
          />
        </div>
      ) : null}
      <div className="boutique-copy site-section-copy">
        {eyebrow ? (
          <p {...elements.text("eyebrow")} className="boutique-kicker">
            {eyebrow}
          </p>
        ) : null}
        <h1 {...elements.text("title")} className="font-site-heading">
          {split >= 0 && title ? (
            <>
              {title.slice(0, split + 1)} <em>{title.slice(split + 2)}</em>
            </>
          ) : (
            title
          )}
        </h1>
        {subtitle ? <p {...elements.text("subtitle")}>{subtitle}</p> : null}
        <div className="boutique-actions">
          {children}
          {gallery && gallery.slug !== section.props["buttonHref"] ? (
            <SiteLink slug={gallery.slug} className="boutique-link">
              <SectionButtonContent section={section} slot="gallery">
                Discover Our Space
              </SectionButtonContent>
            </SiteLink>
          ) : null}
        </div>
      </div>
      {!editing && section.variant === "overlay" ? (
        <ArrowDown
          aria-hidden
          className="absolute bottom-6 left-1/2 size-5 motion-safe:animate-bounce"
        />
      ) : null}
    </div>
  );
}

function value(entry: Entry, key: string) {
  const data = entry.data[key];
  return typeof data === "string" || typeof data === "number" ? String(data) : "";
}

function Dish({ entry }: { entry: Entry }) {
  const { editing } = useSite();
  const field = (field: string) =>
    editorAttributes(editing, { scope: "entry", id: entry.id, field });
  const photo = value(entry, "image");
  const price = value(entry, "price");
  return (
    <article
      className="flex gap-4 border-b border-site-border py-6"
      {...editorAttributes(editing, { scope: "entry", id: entry.id })}
    >
      {photo ? (
        <img
          {...field("image")}
          className="size-20 object-cover @2xl:size-28"
          loading="lazy"
          src={photo}
          alt={value(entry, "title")}
        />
      ) : null}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 {...field("title")} className="font-site-heading text-3xl">
            {value(entry, "title")}
          </h3>
          {price ? (
            <span {...field("price")} className="text-sm tabular-nums">
              NPR {price}
            </span>
          ) : null}
        </div>
        <p {...field("body")} className="my-2 text-sm text-site-soft">
          {value(entry, "body")}
        </p>
        <div className="flex flex-wrap items-center gap-3 text-xs text-site-primary">
          {entry.data["vegetarian"] ? (
            <span className="inline-flex items-center gap-1">
              <Leaf size={14} />
              Vegetarian
            </span>
          ) : null}
          {entry.data["bestseller"] ? "Bestseller" : null}
          {entry.data["unavailable"] ? <strong>Unavailable</strong> : null}
        </div>
      </div>
    </article>
  );
}

function Album({
  items,
  layout,
  section,
}: {
  items: Entry[];
  layout: string;
  section: Section;
}) {
  const { editing, site } = useSite();
  const titles = photoTitleStyle(section.props["photoTitleStyle"], isBoutique(site.templateId));
  const titleTypography = sectionStyle(section, photoTitleElement);
  const style = galleryLayouts.find((item) => item.id === layout)?.id ?? "grid";
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  const [index, setIndex] = useState<number | null>(null);
  const active = index === null ? undefined : items[index];
  function move(step: number) {
    setIndex((i) => ((i ?? 0) + step + items.length) % items.length);
  }
  return (
    <>
      <div
        className={style === "editorial" ? "boutique-album" : "photo-album"}
        data-gallery-layout={style}
        data-photo-title={titles}
      >
        {items.map((entry, i) => (
          <button
            key={entry.id}
            type="button"
            {...editorAttributes(editing, { scope: "entry", id: entry.id, field: "image" })}
            onClick={() => {
              if (!editing) {
                setIndex(i);
                dialog.current?.showModal();
              }
            }}
          >
            <span className="album-frame">
              <img
                loading="lazy"
                src={value(entry, "image")}
                alt={
                  titles === "viewer" || !value(entry, "title")
                    ? value(entry, "title") || "Gallery photograph"
                    : ""
                }
              />
            </span>
            {titles !== "viewer" && value(entry, "title") && (
              <span
                {...editorAttributes(editing, { scope: "entry", id: entry.id, field: "title" })}
                className="album-title"
                style={titleTypography}
              >
                {value(entry, "title")}
              </span>
            )}
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Photo viewer"
        onClose={() => setIndex(null)}
        className="boutique-viewer"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(-1);
          if (event.key === "ArrowRight") move(1);
        }}
        onTouchStart={(event) => {
          start.current = event.touches[0]?.clientX ?? 0;
        }}
        onTouchEnd={(event) => {
          const distance = start.current - (event.changedTouches[0]?.clientX ?? 0);
          if (Math.abs(distance) > 50) move(Math.sign(distance));
        }}
      >
        {active ? (
          <figure key={active.id}>
            <img src={value(active, "image")} alt={value(active, "title")} />
            <figcaption aria-live="polite" style={titleTypography}>
              {value(active, "caption") || value(active, "title")}
            </figcaption>
          </figure>
        ) : null}
        <button
          type="button"
          aria-label="Close"
          className="right-3 top-3"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {items.length > 1 ? (
          <>
            <button
              type="button"
              className="left-2 top-1/2"
              aria-label="Previous photo"
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              className="right-2 top-1/2"
              aria-label="Next photo"
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
          </>
        ) : null}
      </dialog>
    </>
  );
}

export function BoutiqueCollection({
  items,
  gallery,
  section,
  layout,
  limited,
}: {
  items: Entry[];
  gallery: boolean;
  section: Section;
  layout: string;
  limited: boolean;
}) {
  const [filter, setFilter] = useState("");
  const options = [...new Set(items.map((entry) => value(entry, "category")).filter(Boolean))];
  const current = !limited && options.includes(filter) ? filter : "";
  const visible = items.filter(
    (entry) =>
      (!current || value(entry, "category") === current) && (!gallery || value(entry, "image")),
  );
  return (
    <>
      {!limited && options.length > 1 ? (
        <div className="mb-8 flex flex-wrap justify-center gap-x-6 gap-y-2">
          {["", ...options].map((option) => (
            <button
              type="button"
              className="border-b border-transparent py-3 text-sm aria-pressed:border-current aria-pressed:text-site-primary"
              key={option}
              aria-pressed={current === option}
              onClick={() => setFilter(option)}
            >
              {option || "All"}
            </button>
          ))}
        </div>
      ) : null}
      <div
        key={current}
        className="boutique-results"
        data-gallery-entrance={
          gallery ? motionValue("galleryEntrance", section.props["galleryEntrance"]) : undefined
        }
        data-photo-hover={
          gallery ? motionValue("photoHover", section.props["photoHover"]) : undefined
        }
      >
        {!visible.length ? (
          <p>Nothing to show yet.</p>
        ) : gallery ? (
          <Album items={visible} layout={layout} section={section} />
        ) : (
          <div className={limited ? "mx-auto max-w-3xl" : "grid gap-x-14 @4xl:grid-cols-2"}>
            {visible.map((entry) => (
              <Dish entry={entry} key={entry.id} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
