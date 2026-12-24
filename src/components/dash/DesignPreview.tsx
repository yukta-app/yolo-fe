import { useEffect, useRef, useState } from "react";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { makeSection } from "@/lib/cms/sections";
import type { DesignTab } from "@/lib/cms/design";
import type { CmsState, Website } from "@/lib/cms/types";
import { DeviceToggle, DEVICE_WIDTH, type Device } from "./DeviceToggle";

export function DesignPreview({
  state,
  site,
  part,
}: {
  state: CmsState;
  site: Website;
  part: DesignTab;
}) {
  const [pageId, setPageId] = useState("");
  const [device, setDevice] = useState<Device>("desktop");
  const [width, setWidth] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  const pages = state.pages.filter((page) => page.siteId === site.id);
  const hasPages = pages.length > 0;
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasPages]);
  const home = pages.find((page) => page.slug === "home") ?? pages[0];
  if (!home) return <p className="p-4 text-sm">Create a page to preview the design.</p>;
  const contact = pages.find((page) =>
    page.sections.some((section) => section.type === "contact" && !section.hidden),
  );
  const sampleForm = state.forms.find((form) => form.siteId === site.id && form.enabled);
  const page =
    part === "contact"
      ? (contact ?? {
          ...home,
          sections: [makeSection("contact-form", "sample", { formId: sampleForm?.id ?? "" })],
        })
      : part === "theme" || part === "header"
        ? (pages.find((item) => item.id === pageId) ?? home)
        : home;
  const target = DEVICE_WIDTH[device];
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
        {part === "theme" || part === "header" ? (
          <select
            className="min-w-0 max-w-full rounded-md border bg-background px-3 py-2 text-sm font-medium"
            aria-label="Preview page"
            value={page.id}
            onChange={(event) => {
              setPageId(event.target.value);
              if (frame.current) frame.current.scrollTop = 0;
            }}
          >
            {pages.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        ) : (
          <span className="text-sm font-medium">Preview size</span>
        )}
        <DeviceToggle value={device} onChange={setDevice} />
      </div>
      <div className="bg-muted/60 p-3 sm:p-5">
        <div ref={frame} className="max-h-[65dvh] overflow-auto">
          <div
            inert={part !== "header"}
            className="mx-auto overflow-hidden rounded-sm shadow-sm"
            style={{ width: target, zoom: Math.min(1, (width || target) / target) }}
          >
            <SiteRenderer
              key={page.id}
              state={state}
              site={site}
              page={page}
              mode="preview"
              onNavigate={(slug) => {
                const next = pages.find((item) => item.slug === slug);
                if (next) setPageId(next.id);
              }}
              {...(part === "theme" ? {} : { previewPart: part })}
            />
          </div>
        </div>
      </div>
      <p className="border-t px-4 py-3 text-xs text-muted-foreground">
        {part === "contact" && !contact
          ? "Sample form. Add a Contact Form section in Pages to show it on your website."
          : "Preview only. Apply your changes to update the website."}
      </p>
    </div>
  );
}
