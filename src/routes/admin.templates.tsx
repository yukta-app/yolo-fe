import { createFileRoute } from "@tanstack/react-router";
import { Eye } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/dash/Shell";
import { TemplatePreviewDialog } from "@/components/dash/TemplatePreviewDialog";
import { TemplateThumb } from "@/components/dash/TemplateThumb";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { pageHead } from "@/lib/head";
import { mutate, persistTemplatePatch, useCms } from "@/lib/cms/store";

export const Route = createFileRoute("/admin/templates")({
  head: () => pageHead("Templates", "Eight distinct website designs that all read the same content structure."),
  component: Templates,
});

function Templates() {
  const s = useCms();
  const [previewing, setPreviewing] = useState("");
  return (
    <>
      <PageHeader title="Templates" description="A template controls layout, type and color only. Every template reads the same website content, so switching never loses anything." />
      <div className="grid gap-6 md:grid-cols-2">
        {s.templates.map((t) => {
          const used = s.websites.filter((w) => w.templateId === t.id).length;
          const swatches = [t.theme.primary, t.theme.secondary, t.theme.accent, t.theme.background];
          return (
            <article key={t.id} className="overflow-hidden rounded-xl border bg-card shadow-soft">
              <TemplateThumb state={s} template={t} />
              <div className="p-5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand">{t.category}</p>
                    <h2 className="mt-0.5 text-lg font-semibold">{t.name}</h2>
                  </div>
                  <Switch
                    aria-label={`${t.name} available`}
                    checked={t.active}
                    onCheckedChange={(v) => { mutate((st) => ({ ...st, templates: st.templates.map((x) => (x.id === t.id ? { ...x, active: v } : x)) })); persistTemplatePatch(t.id, { active: v }); }}
                  />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{t.description}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    {swatches.map((c) => <span key={c} className="size-4 rounded-full border" style={{ backgroundColor: c }} />)}
                  </span>
                  <span>{t.theme.headingFont} / {t.theme.bodyFont}</span>
                  <span>{used} {used === 1 ? "website" : "websites"}</span>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <p className="min-w-0 text-xs text-muted-foreground">Suits: {t.industries.map((i) => s.industries.find((x) => x.id === i)?.name ?? i).join(", ")}</p>
                  <Button variant="outline" size="sm" onClick={() => setPreviewing(t.id)}><Eye />Live preview</Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <TemplatePreviewDialog state={s} template={s.templates.find((t) => t.id === previewing)} onClose={() => setPreviewing("")} />
    </>
  );
}
