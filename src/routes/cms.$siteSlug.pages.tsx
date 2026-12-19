import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Eye, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";
import { PageHeader, Panel, StatusBadge } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { pageHead } from "@/lib/head";
import { mutate, newId, persistPagePatch, persistRevision, restorePageRevision, savePageRevision, updatePage, updateSections, useCms } from "@/lib/cms/store";
import { SECTION_DEFS, makeSection } from "@/lib/cms/sections";
import type { Section, SectionTone } from "@/lib/cms/types";
import { useSiteData } from "@/lib/cms/useSite";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cms/$siteSlug/pages")({
  head: () => pageHead("Pages", "Build and publish pages with sections."),
  component: Pages,
});

const TONES: SectionTone[] = ["default", "muted", "primary", "dark"];

function parseTone(value: string): SectionTone | undefined {
  return TONES.find((tone) => tone === value);
}

function Pages() {
  const { siteSlug } = Route.useParams();
  const { site, pages } = useSiteData(siteSlug);
  const s = useCms();
  const [pageId, setPageId] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string>("");
  const [revisionNote, setRevisionNote] = useState<string>("");
  if (!site) return null;
  const page = pages.find((p) => p.id === pageId) ?? pages[0];
  if (!page) return null;
  const selected = page.sections.find((sec) => sec.id === (selectedId || page.sections[0]?.id)) ?? page.sections[0];
  const pageIdValue = page.id;
  const setSections = (fn: (sections: Section[]) => Section[]) => {
    const next = fn(page.sections);
    mutate((st) => updateSections(st, pageIdValue, () => next));
    persistPagePatch(pageIdValue, { sections: next, updatedAt: new Date().toISOString().slice(0, 10) });
  };
  const addSection = (defId: string) => {
    const sec = makeSection(defId, newId());
    setSections((arr) => [...arr, sec]);
    setSelectedId(sec.id);
    toast.success("Section added");
  };
  const move = (id: string, dir: -1 | 1) => setSections((arr) => {
    const i = arr.findIndex((x) => x.id === id); if (i < 0) return arr;
    const j = i + dir; if (j < 0 || j >= arr.length) return arr;
    const next = [...arr]; const [item] = next.splice(i, 1); if (!item) return arr; next.splice(j, 0, item); return next;
  });
  const patchSelected = (patch: Partial<Section>) => {
    if (!selected) return;
    setSections((arr) => arr.map((x) => x.id === selected.id ? { ...x, ...patch } : x));
  };
  const patchProp = (key: string, value: string) => {
    if (!selected) return;
    patchSelected({ props: { ...selected.props, [key]: value } });
  };
  const revisions = s.pageRevisions.filter((r) => r.pageId === page.id);
  const saveRevision = () => {
    const id = newId();
    const note = revisionNote.trim() || "Manual save";
    mutate((st) => savePageRevision(st, page, note, id));
    persistRevision({ id, pageId: page.id, siteId: page.siteId, at: new Date().toISOString(), note, snapshot: { ...page, sections: page.sections.map((sec) => ({ ...sec, props: { ...sec.props }, items: sec.items.map((item) => ({ ...item })) })) } });
    setRevisionNote("");
    toast.success("Revision saved");
  };
  return (
    <>
      <PageHeader title="Pages" description="Visual page builder: add sections, edit content, reorder, and publish." actions={<Button asChild variant="outline"><Link to="/preview/$siteSlug" params={{ siteSlug }}><Eye />Preview</Link></Button>} />
      <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <div className="rounded-xl border bg-card p-3 shadow-soft">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pages</p>
            <div className="space-y-1">
              {pages.map((p) => (
                <button key={p.id} type="button" onClick={() => { setPageId(p.id); setSelectedId(""); }} className={cn("flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm hover:bg-accent", p.id === page.id && "bg-accent font-medium")}> 
                  <span className="truncate">{p.title}</span><StatusBadge status={p.status} />
                </button>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="outline" onClick={() => { const next: "published" | "draft" = page.status === "published" ? "draft" : "published"; const updatedAt = new Date().toISOString().slice(0, 10); mutate((st) => updatePage(st, pageIdValue, (x) => ({ ...x, status: next, updatedAt }))); persistPagePatch(pageIdValue, { status: next, updatedAt }); toast.success(`Page ${next}`); }}>{page.status === "published" ? "Unpublish" : "Publish"}</Button>
            </div>
          </div>
          <div className="rounded-xl border bg-card p-3 shadow-soft">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Add section</p>
            <div className="max-h-[45vh] space-y-1 overflow-y-auto">
              {SECTION_DEFS.map((def) => (
                <button key={def.id} type="button" onClick={() => addSection(def.id)} className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent">
                  <span className="truncate">{def.name}</span><Plus className="size-3.5 text-muted-foreground" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border bg-muted/30 shadow-soft">
          <div className="border-b bg-card px-3 py-2 text-xs text-muted-foreground">Canvas · {page.title} · click a section to edit</div>
          <div className="max-h-[75vh] overflow-auto bg-white">
            <SiteRenderer state={s} site={site} page={page} mode="preview" selectedSectionId={selected?.id} onSelectSection={setSelectedId} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border bg-card p-4 shadow-soft">
            <p className="mb-3 text-sm font-semibold">Section inspector</p>
            {selected ? (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">{selected.type} · {selected.defId}</p>
                <Field label="Variant"><Input value={selected.variant} onChange={(e) => patchSelected({ variant: e.target.value })} /></Field>
                <Field label="Tone">
                  <Select value={selected.tone} onValueChange={(value) => {
                    const tone = parseTone(value);
                    if (tone) patchSelected({ tone });
                  }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="muted">Muted</SelectItem>
                      <SelectItem value="primary">Primary</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <label className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">Hidden <Switch checked={selected.hidden} onCheckedChange={(v) => patchSelected({ hidden: v })} /></label>
                {Object.keys(selected.props).map((key) => (
                  <Field key={key} label={key}><Input value={selected.props[key] ?? ""} onChange={(e) => patchProp(key, e.target.value)} /></Field>
                ))}
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button size="sm" variant="outline" onClick={() => move(selected.id, -1)}><ArrowUp className="size-3.5" />Up</Button>
                  <Button size="sm" variant="outline" onClick={() => move(selected.id, 1)}><ArrowDown className="size-3.5" />Down</Button>
                  <Button size="sm" variant="destructive" onClick={() => { setSections((arr) => arr.filter((x) => x.id !== selected.id)); setSelectedId(""); }}><Trash2 className="size-3.5" />Remove</Button>
                </div>
              </div>
            ) : <p className="text-sm text-muted-foreground">Select a section.</p>}
          </div>
          <div className="rounded-xl border bg-card p-4 shadow-soft">
            <p className="mb-2 text-sm font-semibold">Sections</p>
            <div className="space-y-1">
              {page.sections.map((sec, i) => (
                <button key={sec.id} type="button" onClick={() => setSelectedId(sec.id)} className={cn("flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent", sec.id === selected?.id && "bg-accent")}>
                  <span className="truncate">{i + 1}. {sec.props["title"] || sec.defId}</span>
                  {sec.hidden ? <span className="text-xs text-muted-foreground">hidden</span> : null}
                </button>
              ))}
            </div>
          </div>
          <Panel title="Version history" description="Save a named snapshot, then restore it in one click.">
            <div className="space-y-3 p-4">
              <Field label="Revision note">
                <Input value={revisionNote} onChange={(e) => setRevisionNote(e.target.value)} placeholder="Before summer update" />
              </Field>
              <Button size="sm" variant="outline" onClick={saveRevision} disabled={page.sections.length === 0}>Save revision</Button>
              <div className="space-y-2 border-t pt-3">
                {revisions.length === 0 ? <p className="text-xs text-muted-foreground">No revisions saved yet.</p> : null}
                {revisions.map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-2 rounded-md border px-2 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">{r.note}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{new Date(r.at).toLocaleString()}</p>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => {
                      mutate((st) => restorePageRevision(st, r.id));
                      persistPagePatch(pageIdValue, { sections: r.snapshot.sections, updatedAt: new Date().toISOString().slice(0, 10), title: r.snapshot.title, seoTitle: r.snapshot.seoTitle, seoDescription: r.snapshot.seoDescription, status: r.snapshot.status });
                      toast.success("Revision restored");
                    }}>Restore</Button>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
