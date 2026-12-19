import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/dash/Shell";
import { SiteThumb } from "@/components/dash/TemplateThumb";
import { ThemeEditor } from "@/components/dash/ThemeEditor";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { mutate, persistWebsitePatch, updateSite } from "@/lib/cms/store";
import type { Theme, Website } from "@/lib/cms/types";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/cms/$siteSlug/appearance")({
  head: () => pageHead("Website appearance", "Colors, fonts, buttons and spacing for the whole website."),
  component: Appearance,
});

function Editor({ site }: { site: Website }) {
  const { state } = useSiteData(site.slug);
  const [draft, setDraft] = useState<Theme>(site.theme);
  const changed = JSON.stringify(draft) !== JSON.stringify(site.theme);
  const template = state.templates.find((t) => t.id === site.templateId);
  return (
    <>
      <PageHeader
        title="Website appearance"
        description="Try changes in the preview first. Visitors only see them after you apply."
        actions={
          <>
            {template ? <Button variant="ghost" onClick={() => setDraft(template.theme)}>Template defaults</Button> : null}
            <Button variant="outline" disabled={!changed} onClick={() => setDraft(site.theme)}>Discard</Button>
            <Button disabled={!changed} onClick={() => { mutate((s) => updateSite(s, site.id, { theme: draft })); persistWebsitePatch(site.id, { theme: draft }); toast.success("Appearance applied to the website"); }}>Apply to website</Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="rounded-xl border bg-card p-5 shadow-soft"><ThemeEditor theme={draft} onChange={setDraft} /></div>
        <div className="self-start overflow-hidden rounded-xl border shadow-soft">
          <SiteThumb state={state} site={{ ...site, theme: draft }} className="aspect-[4/5] w-full" />
        </div>
      </div>
    </>
  );
}

function Appearance() {
  const { siteSlug } = Route.useParams();
  const { site } = useSiteData(siteSlug);
  return site ? <Editor key={site.id} site={site} /> : null;
}
