import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";
import { PageHeader, Panel } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { pageHead } from "@/lib/head";
import { mutate, newId, persistWebsitePatch, updateSite } from "@/lib/cms/store";
import type { FooterColumn, NavItem } from "@/lib/cms/types";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/cms/$siteSlug/navigation")({
  head: () => pageHead("Navigation", "The menu shown in the website's header and footer."),
  component: NavigationEditor,
});

function NavigationEditor() {
  const { siteSlug } = Route.useParams();
  const { site, pages } = useSiteData(siteSlug);
  if (!site) return null;
  const footer = site.footer ?? { columns: [], note: `© ${site.createdAt.slice(0, 4)} ${site.name}. All rights reserved.` };
  const saveNav = (nav: NavItem[]) => {
    mutate((s) => updateSite(s, site.id, { nav }));
    persistWebsitePatch(site.id, { nav });
  };
  const saveFooter = (next: typeof footer) => {
    mutate((s) => updateSite(s, site.id, { footer: next }));
    persistWebsitePatch(site.id, { footer: next });
  };
  const move = (i: number, by: number) => {
    const next = [...site.nav];
    const [item] = next.splice(i, 1);
    if (item) next.splice(i + by, 0, item);
    saveNav(next);
  };
  const addChild = (parentId: string) => {
    const first = pages[0];
    if (!first) return;
    saveNav(site.nav.map((n) => n.id === parentId ? { ...n, children: [...(n.children ?? []), { id: newId(), label: "New link", pageSlug: first.slug, visible: true }] } : n));
  };
  const setChild = (parentId: string, childId: string, patch: Partial<NavItem>) => {
    saveNav(site.nav.map((n) => n.id === parentId ? { ...n, children: (n.children ?? []).map((c) => c.id === childId ? { ...c, ...patch } : c) } : n));
  };
  const removeChild = (parentId: string, childId: string) => {
    saveNav(site.nav.map((n) => n.id === parentId ? { ...n, children: (n.children ?? []).filter((c) => c.id !== childId) } : n));
  };
  const addColumn = () => saveFooter({ ...footer, columns: [...footer.columns, { id: newId(), title: "New column", links: [] }] });
  const setColumn = (id: string, patch: Partial<FooterColumn>) => saveFooter({ ...footer, columns: footer.columns.map((c) => c.id === id ? { ...c, ...patch } : c) });
  return (
    <>
      <PageHeader title="Navigation & footer" description="Configure header links (including dropdowns) and footer columns." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Header navigation">
          <ul className="divide-y">
            {site.nav.map((n, i) => (
              <li key={n.id} className="space-y-2 px-4 py-3">
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2">
                  <span className="flex">
                    <Button variant="ghost" size="icon" disabled={i === 0} aria-label={`Move ${n.label} up`} onClick={() => move(i, -1)}><ChevronUp /></Button>
                    <Button variant="ghost" size="icon" disabled={i === site.nav.length - 1} aria-label={`Move ${n.label} down`} onClick={() => move(i, 1)}><ChevronDown /></Button>
                  </span>
                  <Input aria-label="Menu label" value={n.label} onChange={(e) => saveNav(site.nav.map((x) => (x.id === n.id ? { ...x, label: e.target.value } : x)))} />
                  <Switch aria-label={`Show ${n.label}`} checked={n.visible} onCheckedChange={(v) => saveNav(site.nav.map((x) => (x.id === n.id ? { ...x, visible: v } : x)))} />
                  <Button variant="outline" size="sm" onClick={() => addChild(n.id)}><Plus className="size-3.5" />Child</Button>
                </div>
                <p className="pl-20 text-xs text-muted-foreground">Links to /{n.pageSlug}</p>
                {(n.children ?? []).map((c) => (
                  <div key={c.id} className="ml-20 grid grid-cols-[1fr_180px_auto_auto] items-center gap-2">
                    <Input aria-label="Child label" value={c.label} onChange={(e) => setChild(n.id, c.id, { label: e.target.value })} />
                    <Select value={c.pageSlug} onValueChange={(v) => setChild(n.id, c.id, { pageSlug: v })}>
                      <SelectTrigger aria-label="Child page"><SelectValue /></SelectTrigger>
                      <SelectContent>{pages.map((p) => <SelectItem key={p.id} value={p.slug}>{p.title}</SelectItem>)}</SelectContent>
                    </Select>
                    <Switch aria-label={`Show ${c.label}`} checked={c.visible} onCheckedChange={(v) => setChild(n.id, c.id, { visible: v })} />
                    <Button variant="ghost" size="icon" aria-label={`Remove ${c.label}`} onClick={() => removeChild(n.id, c.id)}><Trash2 /></Button>
                  </div>
                ))}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Footer" actions={<Button variant="outline" size="sm" onClick={addColumn}><Plus />Add column</Button>}>
          <div className="space-y-4 p-4">
            <Field label="Footer note"><Input value={footer.note} onChange={(e) => saveFooter({ ...footer, note: e.target.value })} /></Field>
            {footer.columns.map((col) => (
              <div key={col.id} className="space-y-2 rounded-lg border p-3">
                <div className="flex items-center gap-2">
                  <Input aria-label="Column title" value={col.title} onChange={(e) => setColumn(col.id, { title: e.target.value })} />
                  <Button variant="ghost" size="icon" aria-label="Remove column" onClick={() => saveFooter({ ...footer, columns: footer.columns.filter((c) => c.id !== col.id) })}><Trash2 /></Button>
                </div>
                {col.links.map((l) => (
                  <div key={l.id} className="grid grid-cols-[1fr_160px_auto] gap-2">
                    <Input aria-label="Link label" value={l.label} onChange={(e) => setColumn(col.id, { links: col.links.map((x) => x.id === l.id ? { ...x, label: e.target.value } : x) })} />
                    <Select value={l.pageSlug} onValueChange={(v) => setColumn(col.id, { links: col.links.map((x) => x.id === l.id ? { ...x, pageSlug: v } : x) })}>
                      <SelectTrigger aria-label="Link page"><SelectValue /></SelectTrigger>
                      <SelectContent>{pages.map((p) => <SelectItem key={p.id} value={p.slug}>{p.title}</SelectItem>)}</SelectContent>
                    </Select>
                    <Button variant="ghost" size="icon" aria-label="Remove link" onClick={() => setColumn(col.id, { links: col.links.filter((x) => x.id !== l.id) })}><Trash2 /></Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => { const first = pages[0]; if (!first) return; setColumn(col.id, { links: [...col.links, { id: newId(), label: "New link", pageSlug: first.slug }] }); toast.success("Link added"); }}><Plus className="size-3.5" />Add link</Button>
              </div>
            ))}
            {footer.columns.length === 0 ? <p className="text-sm text-muted-foreground">No footer columns yet. Add one for quick links.</p> : null}
          </div>
        </Panel>
      </div>
    </>
  );
}
