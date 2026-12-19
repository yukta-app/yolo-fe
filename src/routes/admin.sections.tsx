import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/dash/Shell";
import { pageHead } from "@/lib/head";
import { SECTION_DEFS, VARIANT_LABELS } from "@/lib/cms/sections";
import { useCms } from "@/lib/cms/store";

export const Route = createFileRoute("/admin/sections")({
  head: () => pageHead("Section library", "Reusable page sections owners can add to any page, each with several design variants."),
  component: Sections,
});

const GROUPS = ["General", "Education", "Cafe", "Corporate"] as const;

function Sections() {
  const s = useCms();
  return (
    <>
      <PageHeader title="Section library" description="The building blocks of every page. Dynamic sections pull published entries from a content module automatically." />
      <div className="space-y-9">
        {GROUPS.map((group) => (
          <section key={group}>
            <h2 className="mb-3 font-display text-2xl">{group}</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {SECTION_DEFS.filter((d) => d.group === group).map((d) => {
                const source = s.modules.find((m) => m.id === d.source);
                return (
                  <article key={d.id} className="rounded-xl border bg-card p-4 shadow-soft">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold">{d.name}</h3>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${source ? "bg-brand-soft text-brand" : "bg-muted text-muted-foreground"}`}>{source ? "Dynamic" : "Manual"}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{d.description}</p>
                    {source ? <p className="mt-2 text-xs text-muted-foreground">Content from: <span className="font-medium text-foreground">{source.name}</span></p> : null}
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {d.variants.map((v) => <li key={v} className="rounded-md border px-2 py-0.5 text-xs">{VARIANT_LABELS[v] ?? v}</li>)}
                    </ul>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
