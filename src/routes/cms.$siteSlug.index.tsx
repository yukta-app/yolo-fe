import { createFileRoute, Link } from "@tanstack/react-router";
import { useRole } from "@/components/dash/SessionGate";
import { ArrowUpRight, PanelTop, PanelBottom, Contact } from "lucide-react";

import { PageHeader, Panel } from "@/components/dash/Shell";
import { SiteThumb } from "@/components/dash/TemplateThumb";
import { Icon } from "@/components/Icon";
import { pageHead } from "@/lib/head";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/cms/$siteSlug/")({
  head: () => pageHead("Website overview", "Pages, content and inquiries for this website at a glance."),
  component: Overview,
});

function Overview() {
  const { siteSlug } = Route.useParams();
  const { state, site, pages, entries, inquiries, modules } = useSiteData(siteSlug);
  const role = useRole();
  if (!site) return null;
  const template = state.templates.find((t) => t.id === site.templateId);
  const stats = [
    { label: "Pages", value: pages.length },
    { label: "Published entries", value: entries.filter((e) => e.status === "published" && site.modules.includes(e.moduleId)).length },
    { label: "Drafts", value: entries.filter((e) => e.status === "draft").length + pages.filter((p) => p.status === "draft").length },
    { label: "Inquiries", value: inquiries.length },
  ];
  return (
    <>
      <PageHeader title={`Welcome back to ${site.name}`} description={`${template?.name ?? ""} template · ${modules.length} content modules enabled`} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border shadow-soft sm:grid-cols-4">
            {stats.map((st) => (
              <div key={st.label} className="bg-card p-4">
                <p className="font-display text-4xl leading-none">{st.value}</p>
                <p className="mt-2 text-xs text-muted-foreground">{st.label}</p>
              </div>
            ))}
          </div>
          {role==="Website Owner"||role==="Super Admin"?<Panel title="Website design" description="Choose a layout and customize its colors and spacing.">
            <div className="grid gap-px bg-border sm:grid-cols-3">
              {[{id:"header",label:"Header",icon:PanelTop},{id:"contact",label:"Contact form",icon:Contact},{id:"footer",label:"Footer",icon:PanelBottom}].map(item=>
                <Link key={item.id} to="/cms/$siteSlug/appearance" params={{siteSlug}} hash={item.id} className="flex items-center gap-2 bg-card px-4 py-5 text-sm font-medium hover:bg-accent">
                  <item.icon className="size-5 shrink-0 text-brand"/>{item.label}<ArrowUpRight className="ml-auto size-4 shrink-0 text-muted-foreground"/>
                </Link>)}
            </div>
          </Panel>:null}
          <Panel title="Your content" description="Only the modules enabled for this website appear here.">
            <div className="grid gap-px bg-border sm:grid-cols-2">
              {modules.map((m) => {
                const n = entries.filter((e) => e.moduleId === m.id).length;
                return (
                  <Link key={m.id} to="/cms/$siteSlug/content/$moduleId" params={{ siteSlug, moduleId: m.id }} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 bg-card px-5 py-3.5 transition-colors hover:bg-accent/60">
                    <span className="flex size-9 items-center justify-center rounded-md bg-brand-soft text-brand"><Icon name={m.icon} className="size-4.5" /></span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{m.name}</span>
                      <span className="block text-xs text-muted-foreground">{n} {n === 1 ? "entry" : "entries"}</span>
                    </span>
                    <ArrowUpRight className="size-4 text-muted-foreground" />
                  </Link>
                );
              })}
            </div>
          </Panel>
          <Panel title="Latest inquiries" actions={<Link to="/cms/$siteSlug/inquiries" params={{ siteSlug }} className="text-xs font-medium text-brand">View all</Link>}>
            {inquiries.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted-foreground">No inquiries yet.</p>
            ) : (
              <ul className="divide-y">
                {inquiries.slice(0, 3).map((q) => (
                  <li key={q.id} className="px-5 py-3.5 text-sm">
                    <p className="font-medium">{q.name} <span className="font-normal text-muted-foreground">· {q.form} · {q.at}</span></p>
                    <p className="mt-0.5 text-muted-foreground">{q.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
        <Panel title="Your website" className="self-start overflow-hidden">
          <SiteThumb state={state} site={site} className="aspect-[4/5] w-full" />
          <div className="grid grid-cols-2 gap-px border-t bg-border text-center text-sm font-medium">
            <Link to="/cms/$siteSlug/pages" params={{ siteSlug }} className="bg-card py-3 hover:bg-accent/60">Edit pages</Link>
            <Link to="/cms/$siteSlug/appearance" params={{ siteSlug }} className="bg-card py-3 hover:bg-accent/60">Change look</Link>
          </div>
        </Panel>
      </div>
    </>
  );
}
