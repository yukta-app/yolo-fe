import { Field } from "./Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { getCmsState, mutate, persistWebsitePatch, updateSite } from "@/lib/cms/store";
import type { FooterColumn, FooterConfig, Page, Website } from "@/lib/cms/types";
import { findNav, patchNav, type VisualTarget } from "@/lib/cms/visual";

type RecordTarget = Exclude<VisualTarget, { scope: "section" }>;
const FOOTER_FIELDS = ["bio", "address", "phone", "email", "hours", "note"] satisfies (keyof FooterConfig)[];
const FOOTER_LABELS = { bio: "Brand bio", address: "Address", phone: "Phone", email: "Email", hours: "Hours", note: "Copyright" };

function footerConfig(site: Website): FooterConfig {
  return site.footer ?? { columns: [], note: "© 2026 " + site.name + ". All rights reserved." };
}

function saveSite(id: string, build: (site: Website) => Partial<Website>) {
  const site = getCmsState().websites.find(row => row.id === id);
  if (!site) return;
  const patch = build(site);
  mutate(state => updateSite(state, id, patch));
  persistWebsitePatch(id, patch, true);
}

function Destination({ pages, value, change }: { pages: Page[]; value: string; change: (value: string) => void }) {
  return <Field label="Destination page">
    <select aria-label="Destination page" className="w-full rounded-md border bg-card p-2 text-sm" value={value} onChange={event => change(event.target.value)}>
      {pages.map(page => <option key={page.id} value={page.slug}>{page.title}</option>)}
    </select>
  </Field>;
}

export function VisualRecordFields({ target, site, pages, canManage, openEntry }: {
  target: RecordTarget;
  site: Website;
  pages: Page[];
  canManage: boolean;
  openEntry: () => void;
}) {
  if (target.scope === "entry") return <Button size="sm" variant="outline" onClick={openEntry}>Edit content entry</Button>;
  if (!canManage) return <p className="text-sm text-muted-foreground">Website owners can change navigation and footer content.</p>;
  if (target.scope === "nav") {
    const item = findNav(site.nav, target.id);
    if (!item) return null;
    const change = (patch: Partial<typeof item>) => saveSite(site.id, current => ({ nav: patchNav(current.nav, target.id, patch) }));
    return <div className="space-y-3">
      <Field label="Menu label"><Input value={item.label} onChange={event => change({ label: event.target.value })} /></Field>
      <Destination pages={pages} value={item.pageSlug} change={pageSlug => change({ pageSlug })} />
      <label className="flex items-center justify-between text-sm">Visible <Switch checked={item.visible} onCheckedChange={visible => change({ visible })} /></label>
    </div>;
  }
  const footer = footerConfig(site);
  if (!target.field) {
    const key = FOOTER_FIELDS.find(field => field === target.id);
    if (!key) return null;
    const fallback = key === "note" ? "" : key === "bio" ? site.description : site[key];
    return <Field label={FOOTER_LABELS[key]}><Input value={footer[key] ?? fallback} onChange={event => {
      const value = event.target.value;
      saveSite(site.id, current => ({ footer: { ...footerConfig(current), [key]: value } }));
    }} /></Field>;
  }
  const column = footer.columns.find(row => row.id === (target.field === "title" ? target.id : target.field));
  if (!column) return null;
  const changeColumn = (change: (current: FooterColumn) => FooterColumn) => saveSite(site.id, current => {
    const footer = footerConfig(current);
    return { footer: { ...footer, columns: footer.columns.map(row => row.id === column.id ? change(row) : row) } };
  });
  if (target.field === "title") return <Field label="Column title"><Input value={column.title} onChange={event => {
    const title = event.target.value;
    changeColumn(current => ({ ...current, title }));
  }} /></Field>;
  const link = column.links.find(row => row.id === target.id);
  if (!link) return null;
  const changeLink = (patch: Partial<typeof link>) => changeColumn(current => ({
    ...current, links: current.links.map(row => row.id === link.id ? { ...row, ...patch } : row),
  }));
  return <div className="space-y-3">
    <Field label="Link label"><Input value={link.label} onChange={event => changeLink({ label: event.target.value })} /></Field>
    <Destination pages={pages} value={link.pageSlug} change={pageSlug => changeLink({ pageSlug })} />
  </div>;
}
