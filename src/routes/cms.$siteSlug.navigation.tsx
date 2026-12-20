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
import type { FooterColumn, NavItem, Page } from "@/lib/cms/types";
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
  const addColumn = () => saveFooter({ ...footer, columns: [...footer.columns, { id: newId(), title: "New column", links: [] }] });
  const setColumn = (id: string, patch: Partial<FooterColumn>) => saveFooter({ ...footer, columns: footer.columns.map((c) => c.id === id ? { ...c, ...patch } : c) });
  return (
    <>
      <PageHeader title="Navigation & footer" description="Configure header links (including dropdowns) and footer columns." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Header navigation">
          <MenuTree items={site.nav} pages={pages} save={saveNav} />
        </Panel>

        <Panel title="Footer" actions={<Button variant="outline" size="sm" onClick={addColumn}><Plus />Add column</Button>}>
          <div className="space-y-4 p-4">
            <Field label="Brand bio"><Input value={footer.bio ?? site.description} onChange={event => saveFooter({...footer,bio:event.target.value})}/></Field>
            {Object.entries({address:"Address",phone:"Phone",email:"Email",hours:"Hours"}).map(([key,label]) => {
              if (key !== "address" && key !== "phone" && key !== "email" && key !== "hours") return null;
              return <Field key={key} label={label}><Input value={footer[key] ?? site[key]} onChange={event => saveFooter({...footer,[key]:event.target.value})}/></Field>;
            })}
            <Field label="Copyright"><Input value={footer.note} onChange={(e) => saveFooter({ ...footer, note: e.target.value })} /></Field>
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

function MenuTree({items,pages,save,nested=false}: {items:NavItem[]; pages:Page[]; save:(next:NavItem[])=>void; nested?:boolean}) {
  const first = pages[0];
  function move(index:number,by:number) {
    const next = [...items];
    const [item] = next.splice(index,1);
    if(item) { next.splice(index+by,0,item); save(next); }
  }
  return <div className="space-y-2 border-l p-2">
    {items.map((item,index) => {
      const update = (patch:Partial<NavItem>) => save(items.map(row => row.id === item.id ? {...row,...patch} : row));
      return <div key={item.id} className="min-w-56 space-y-2 rounded-lg border bg-card p-2">
        <div className="flex items-center gap-1">
          <Input aria-label="Menu label" value={item.label} onChange={e=>update({label:e.target.value})}/>
          <Switch aria-label={"Show "+item.label} checked={item.visible} onCheckedChange={visible=>update({visible})}/>
          <Button size="icon" variant="ghost" aria-label="Move up" disabled={!index} onClick={()=>move(index,-1)}><ChevronUp/></Button>
          <Button size="icon" variant="ghost" aria-label="Move down" disabled={index===items.length-1} onClick={()=>move(index,1)}><ChevronDown/></Button>
          <Button size="icon" variant="ghost" aria-label={"Remove "+item.label} onClick={()=>save(items.filter(row=>row.id!==item.id))}><Trash2/></Button>
        </div>
        <select aria-label="Destination page" className="w-full rounded border p-2 text-sm" value={item.pageSlug} onChange={e=>update({pageSlug:e.target.value})}>
          {pages.map(page=><option key={page.id} value={page.slug}>{page.title}</option>)}
        </select>
        <MenuTree nested items={item.children ?? []} pages={pages} save={children=>update({children})}/>
      </div>;
    })}
    <Button size="sm" variant="outline" disabled={!first} onClick={()=>{if(first) save([...items,{id:newId(),label:first.title,pageSlug:first.slug,visible:true}]);}}><Plus/>{nested?"Add child":"Add link"}</Button>
  </div>;
}
