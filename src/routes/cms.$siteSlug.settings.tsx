import { createFileRoute } from "@tanstack/react-router";

import { Field } from "@/components/dash/Field";
import { PageHeader, Panel } from "@/components/dash/Shell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { pageHead } from "@/lib/head";
import { mutate, persistWebsitePatch, updateSite } from "@/lib/cms/store";
import type { Website } from "@/lib/cms/types";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/cms/$siteSlug/settings")({
  head: () => pageHead("Website settings", "Name, contact details and opening hours shown across the website."),
  component: SiteSettings,
});

function SiteSettings() {
  const { siteSlug } = Route.useParams();
  const { site } = useSiteData(siteSlug);
  if (!site) return null;
  const patch = (p: Partial<Website>) => {
    mutate((s) => updateSite(s, site.id, p));
    persistWebsitePatch(site.id, p);
  };
  return (
    <>
      <PageHeader title="Website settings" description="These details appear in the header, footer and contact sections." />
      <Panel className="max-w-3xl">
        <div className="grid gap-5 p-5 md:grid-cols-2">
          <Field label="Website name"><Input value={site.name} onChange={(e) => patch({ name: e.target.value })} /></Field>
          <Field label="Tagline"><Input value={site.tagline} onChange={(e) => patch({ tagline: e.target.value })} /></Field>
          <Field label="Description" className="md:col-span-2"><Textarea rows={3} value={site.description} onChange={(e) => patch({ description: e.target.value })} /></Field>
          <Field label="Address"><Input value={site.address} onChange={(e) => patch({ address: e.target.value })} /></Field>
          <Field label="Phone"><Input value={site.phone} onChange={(e) => patch({ phone: e.target.value })} /></Field>
          <Field label="Email"><Input type="email" value={site.email} onChange={(e) => patch({ email: e.target.value })} /></Field>
          <Field label="Opening hours"><Input value={site.hours} onChange={(e) => patch({ hours: e.target.value })} /></Field>
        </div>
      </Panel>
    </>
  );
}
