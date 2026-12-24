import { themeWithLogo } from "@/lib/cms/branding";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Eye, PenLine } from "lucide-react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";
import { ModuleToggles } from "@/components/dash/ModuleToggles";
import { EmptyState, PageHeader, Panel, StatusBadge } from "@/components/dash/Shell";
import { TemplateThumb } from "@/components/dash/TemplateThumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { pageHead } from "@/lib/head";
import { changeTemplate, mutate, persistWebsitePatch, setModuleEnabled, slugify, updateSite, useCms } from "@/lib/cms/store";
import type { Website } from "@/lib/cms/types";

export const Route = createFileRoute("/admin/websites/$siteId")({
  head: () => pageHead("Manage website", "Change a website's details, template, content modules and domain."),
  component: ManageWebsite,
});

const STATUSES = ["published", "draft", "suspended", "archived"] as const;

function ManageWebsite() {
  const { siteId } = Route.useParams();
  const s = useCms();
  const site = s.websites.find((w) => w.id === siteId);
  if (!site) {
    return <EmptyState title="Website not found" text="The website is loading or no longer exists." action={<Button asChild><Link to="/admin/websites">Back to websites</Link></Button>} />;
  }
  const industry = s.industries.find((i) => i.id === site.industryId);
  const patch = (p: Partial<Website>) => {
    mutate((st) => updateSite(st, site.id, p));
    persistWebsitePatch(site.id, p);
  };
  const counts: Record<string, number> = {};
  for (const e of s.entries) if (e.siteId === site.id) counts[e.moduleId] = (counts[e.moduleId] ?? 0) + 1;
  const pageCount = s.pages.filter((p) => p.siteId === site.id).length;
  const entryCount = s.entries.filter((e) => e.siteId === site.id).length;

  return (
    <>
      <Link to="/admin/websites" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Websites</Link>
      <PageHeader
        title={site.name}
        description={`${industry?.name ?? "No industry"} · ${pageCount} pages · ${entryCount} content entries`}
        actions={
          <>
            <StatusBadge status={site.status} />
            <Button asChild variant="outline"><Link to="/preview/$siteSlug" params={{ siteSlug: site.slug }}><Eye />Preview</Link></Button>
            <Button asChild><Link to="/cms/$siteSlug" params={{ siteSlug: site.slug }}><PenLine />Owner dashboard</Link></Button>
          </>
        }
      />
      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="template">Template</TabsTrigger>
          <TabsTrigger value="modules">Content modules</TabsTrigger>
          <TabsTrigger value="domain">Domain</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-5">
          <Panel>
            <div className="grid gap-5 p-5 md:grid-cols-2">
              <Field label="Website name"><Input value={site.name} onChange={(e) => patch({ name: e.target.value })} /></Field>
              <Field label="Tagline"><Input value={site.tagline} onChange={(e) => patch({ tagline: e.target.value })} /></Field>
              <Field label="Description" className="md:col-span-2"><Textarea rows={3} value={site.description} onChange={(e) => patch({ description: e.target.value })} /></Field>
              <Field label="Industry">
                <Select value={site.industryId} onValueChange={(v) => patch({ industryId: v })}>
                  <SelectTrigger aria-label="Industry"><SelectValue /></SelectTrigger>
                  <SelectContent>{s.industries.map((i) => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Website owner">
                <Select value={site.ownerId} onValueChange={(v) => patch({ ownerId: v })}>
                  <SelectTrigger aria-label="Website owner"><SelectValue placeholder="Unassigned" /></SelectTrigger>
                  <SelectContent>{s.users.filter((u) => u.role !== "Super Admin").map((u) => <SelectItem key={u.id} value={u.id}>{u.name} · {u.email}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Status" hint="Only published websites are visible to visitors.">
                <Select value={site.status} onValueChange={(v) => { const next = STATUSES.find((x) => x === v); if (next) patch({ status: next }); }}>
                  <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map((st) => <SelectItem key={st} value={st} className="capitalize">{st}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Phone"><Input value={site.phone} onChange={(e) => patch({ phone: e.target.value })} /></Field>
              <Field label="Email"><Input type="email" value={site.email} onChange={(e) => patch({ email: e.target.value })} /></Field>
              <Field label="Address"><Input value={site.address} onChange={(e) => patch({ address: e.target.value })} /></Field>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="template" className="mt-5">
          <p className="mb-4 rounded-lg border bg-brand-soft/50 px-4 py-3 text-sm">Changing the template only changes how the website looks. All {pageCount} pages and {entryCount} content entries stay exactly as they are.</p>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {s.templates.filter((t) => t.active).map((t) => {
              const current = t.id === site.templateId;
              const fits = industry?.templates.includes(t.id) ?? false;
              return (
                <article key={t.id} className={`overflow-hidden rounded-xl border bg-card shadow-soft ${current ? "ring-2 ring-brand" : ""}`}>
                  <TemplateThumb state={s} template={t} base={site} />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold">{t.name}</h3>
                      {fits ? <span className="text-xs text-muted-foreground">Suits {industry?.name}</span> : null}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
                    <Button
                      className="mt-4 w-full"
                      variant={current ? "secondary" : "default"}
                      disabled={current}
                      onClick={() => {
                        mutate((st) => changeTemplate(st, site.id, t.id, true));
                        persistWebsitePatch(site.id, { templateId: t.id, theme: themeWithLogo(t.theme, site.theme) });
                        toast.success(`${site.name} now uses ${t.name}`, { description: "Pages and content were not changed." });
                      }}
                    >
                      {current ? <><Check />Current template</> : "Use this template"}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="modules" className="mt-5">
          <p className="mb-4 rounded-lg border bg-brand-soft/50 px-4 py-3 text-sm">Turning a module off hides it from the owner's dashboard and the public website. Its entries are kept and return when it is turned back on.</p>
          <ModuleToggles
            modules={s.modules}
            enabled={site.modules}
            recommended={industry?.modules ?? []}
            counts={counts}
            onToggle={(id, on) => {
              const modules = on ? [...site.modules.filter((m) => m !== id), id] : site.modules.filter((m) => m !== id);
              mutate((st) => setModuleEnabled(st, site.id, id, on));
              persistWebsitePatch(site.id, { modules });
            }}
          />
        </TabsContent>

        <TabsContent value="domain" className="mt-5 space-y-5">
          <Panel title="Addresses">
            <div className="grid gap-5 p-5 md:grid-cols-2">
              <Field label="Website slug" hint={`Test address: /sites/${site.slug}`}>
                <Input value={site.slug} onChange={(e) => patch({ slug: slugify(e.target.value) })} />
              </Field>
              <Field label="Platform subdomain" hint="Reserved for this website once the platform domain is connected.">
                <Input readOnly value={`${site.slug}.yolo.example`} />
              </Field>
              <Field label="Custom domain" className="md:col-span-2" hint="Enter the domain the organization owns, for example www.schoolname.edu.np.">
                <Input placeholder="www.example.com" value={site.customDomain} onChange={(e) => patch({ customDomain: e.target.value.trim().toLowerCase() })} />
              </Field>
            </div>
          </Panel>
          {site.customDomain ? (
            <Panel title="DNS records to add" description="Add these at the domain's registrar. Ownership is checked before a domain is marked as connected." actions={<StatusBadge status="Not verified" />}>
              <div className="overflow-x-auto p-5">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-muted-foreground"><tr><th className="pb-2 pr-6 font-medium">Type</th><th className="pb-2 pr-6 font-medium">Name</th><th className="pb-2 font-medium">Value</th></tr></thead>
                  <tbody className="font-mono text-xs">
                    <tr className="border-t"><td className="py-2.5 pr-6">CNAME</td><td className="py-2.5 pr-6">{site.customDomain.split(".")[0]}</td><td className="py-2.5">sites.yolo.example</td></tr>
                    <tr className="border-t"><td className="py-2.5 pr-6">TXT</td><td className="py-2.5 pr-6">_yolo</td><td className="py-2.5">verify={site.id}</td></tr>
                  </tbody>
                </table>
                <p className="mt-4 text-xs text-muted-foreground">Automatic verification and HTTPS are not set up yet, so this domain stays "Not verified".</p>
              </div>
            </Panel>
          ) : null}
        </TabsContent>
      </Tabs>
    </>
  );
}
