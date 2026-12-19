import { createFileRoute } from "@tanstack/react-router";

import { Field } from "@/components/dash/Field";
import { PageHeader, Panel } from "@/components/dash/Shell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { pageHead } from "@/lib/head";
import { mutate, persistPagePatch, updatePage } from "@/lib/cms/store";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/cms/$siteSlug/seo")({
  head: () => pageHead("SEO settings", "The title and description search engines show for each page."),
  component: Seo,
});

function Seo() {
  const { siteSlug } = Route.useParams();
  const { site, pages } = useSiteData(siteSlug);
  if (!site) return null;
  return (
    <>
      <PageHeader title="SEO settings" description="What search engines and link previews show for each page." />
      <div className="max-w-3xl space-y-5">
        {pages.map((p) => (
          <Panel key={p.id} title={p.title} description={`/sites/${site.slug}${p.slug === "home" ? "" : `/${p.slug}`}`}>
            <div className="grid gap-4 p-5">
              <Field label="Meta title"><Input value={p.seoTitle} onChange={(e) => { mutate((s) => updatePage(s, p.id, (x) => ({ ...x, seoTitle: e.target.value }))); persistPagePatch(p.id, { seoTitle: e.target.value }); }} /></Field>
              <Field label="Meta description"><Textarea rows={2} value={p.seoDescription} onChange={(e) => { mutate((s) => updatePage(s, p.id, (x) => ({ ...x, seoDescription: e.target.value }))); persistPagePatch(p.id, { seoDescription: e.target.value }); }} /></Field>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
