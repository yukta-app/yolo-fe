import {isBoutique} from "@/lib/cms/starter-templates";
import { HeaderFields } from "@/components/dash/HeaderFields";
import { VersionHistory } from "@/components/dash/VersionHistory";
import { EntryForm } from "@/components/dash/EntryForm";
import { useRole } from "@/components/dash/SessionGate";
import { SectionElementFields, SectionFields, textBinding, type SectionFieldsProps } from "@/components/dash/SectionFields";
import { VisualCanvas } from "@/components/dash/VisualCanvas";
import { VisualRecordFields } from "@/components/dash/VisualRecordFields";
import { useSectionHistory } from "@/components/dash/useSectionHistory";
import { patchEntry } from "@/lib/cms/api";
import { demoMode } from "@/lib/auth";
import { editorId, type VisualTarget } from "@/lib/cms/visual";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PanelTop, Copy, ArrowDown, ArrowUp, Eye, Trash2, Undo2, Redo2, FileText, History } from "lucide-react";
import { SectionOutline } from "@/components/dash/SectionOutline";
import { BuilderCanvas } from "@/components/dash/BuilderCanvas";
import { placeSection } from "@/lib/cms/builder";
import { type DragEvent, useCallback, useRef, useState } from "react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";
import { PageHeader, Panel, StatusBadge } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/head";
import { getCmsState, mutate, newId, persistPagePatch, persistRevision, restorePageRevision, savePageRevision, updatePage, upsertEntry, writePage } from "@/lib/cms/store";
import { SECTION_DEFS, makeSection } from "@/lib/cms/sections";
import type { Entry, Page, Section } from "@/lib/cms/types";
import { useSiteData } from "@/lib/cms/useSite";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cms/$siteSlug/pages")({
  head: () => pageHead("Pages", "Build and publish pages with sections."),
  component: Pages,
});

function Pages() {
  const { siteSlug } = Route.useParams();
  const { site, pages, media, modules, state: s } = useSiteData(siteSlug);
  const role = useRole();
  const [pageId, setPageId] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [panel, setPanel] = useState("Sections");
  const [visual, setVisual] = useState(false);
  const [selection, setSelection] = useState<{ target: VisualTarget | null; parentId: string | undefined }>({ target: null, parentId: undefined });
  const [entryEdit, setEntryEdit] = useState<{ entry: Entry; field?: string } | null>(null);
  const [entryDraft, setEntryDraft] = useState<Entry | null>(null);
  const [savingPage, setSavingPage] = useState(false);
  const [revisionNote, setRevisionNote] = useState("");
  const panels = useRef<HTMLDivElement>(null);
  const inspector = useRef<HTMLHeadingElement>(null);
  const page = pages.find(p => p.id === pageId) ?? pages.find(item => item.slug === "home") ?? pages[0];
  const history = useSectionHistory(page);
  const switchPanel = useCallback((name: string) => {
    setPanel(name);
    const tabs = panels.current;
    if (tabs?.firstElementChild?.getClientRects().length) requestAnimationFrame(() => panels.current?.scrollIntoView({ block: "start" }));
  }, []);
  const selectTarget = useCallback((next: VisualTarget | null, parentId?: string) => {
    setSelection({ target: next, parentId });
    if (next?.scope === "section") setSelectedId(next.id);
    if (next?.scope === "header") switchPanel("Settings");
  }, [switchPanel]);
  if (!site || !page) return null;
  const editing = visual && role !== "Viewer";
  const headerSelected = selection.target?.scope === "header";
  const canManage = role === "Super Admin" || role === "Website Owner";
  const activeTarget = editing || headerSelected ? selection.target : null;
  const sectionId = activeTarget?.scope === "section" ? activeTarget.id : selectedId;
  const selected = headerSelected ? undefined : editing
    ? activeTarget?.scope === "section" ? page.sections.find(section => section.id === sectionId) : undefined
    : page.sections.find(section => section.id === sectionId) ?? page.sections[0];
  const pageIdValue = page.id;
  const setSections = history.change;
  const selectSection = (id: string) => {
    selectTarget({ scope: "section", id, element: { kind: "section" } });
  };
  const editHeader = () => {
    selectTarget({ scope: "header", id: site.id });
  };
  const editSection = (id: string) => {
    selectSection(id);
    switchPanel("Settings");
  };
  const toggleVisibility = (id: string) => {
    setSections(rows => rows.map(row => row.id === id ? { ...row, hidden: !row.hidden } : row));
  };
  const selectPage = (id: string) => {
    setPageId(id);
    setPanel("Sections");
    setSelectedId("");
    selectTarget(null);
  };
  const library = [
    ...SECTION_DEFS.filter(def => !def.source || site.modules.includes(def.source)).map(def => ({
      key: def.id, name: def.name, build: () => makeSection(def.id, newId()),
    })),
    ...modules.map(mod => ({
      key: "module:" + mod.id, name: mod.name + " · live",
      build: (): Section => ({
        id: newId(), defId: "module-grid", type: "collection", hidden: false,
        variant: mod.layout, tone: "default", items: [], props: { title: mod.name, source: mod.id },
      }),
    })),
  ];
  const insert = (section: Section, before?: string) => {
    setSections(arr => placeSection(arr, section, before));
    editSection(section.id);
  };
  const drop = (event: DragEvent, before?: string) => {
    event.preventDefault();
    const block = event.dataTransfer.getData("application/x-yolo-block");
    const id = event.dataTransfer.getData("application/x-yolo-section");
    const section = library.find(item => item.key === block)?.build() ?? page.sections.find(item => item.id === id);
    if (section) insert(section, before);
  };
  const duplicate = (section: Section) => {
    const index = page.sections.indexOf(section);
    insert({ ...structuredClone(section), id: newId() }, page.sections[index+1]?.id);
  };
  const move = (id: string, dir: -1 | 1) => setSections((arr) => {
    const i = arr.findIndex((x) => x.id === id); if (i < 0) return arr;
    const j = i + dir; if (j < 0 || j >= arr.length) return arr;
    const next = [...arr]; const [item] = next.splice(i, 1); if (!item) return arr; next.splice(j, 0, item); return next;
  });
  const fields: SectionFieldsProps | undefined = selected ? {
    section: selected,
    boutique:isBoutique(site.templateId),
    submitDesign:site.theme.design?.contact,
    pages,
    media,
    forms: s.forms.filter(form => form.siteId === site.id),
    modules,
    siteId: site.id,
    patch: (update, group) => setSections(
      sections => sections.map(section => section.id === selected.id ? update(section) : section),
      group ? selected.id + "." + group : undefined,
    ),
  } : undefined;
  const element = activeTarget?.scope === "section" ? activeTarget.element : undefined;
  const elementFields = element && element.kind !== "section" ? element : undefined;
  const parentId = elementFields ? selected?.id : activeTarget?.scope === "entry" ? selection.parentId : undefined;
  const inlineField = elementFields && fields ? textBinding(fields, elementFields) : undefined;
  const label = headerSelected ? "Header" : activeTarget?.scope === "entry" ? "Content"
    : activeTarget?.scope === "nav" ? "Navigation"
    : activeTarget?.scope === "footer" ? "Footer"
    : elementFields?.kind === "image" ? "Image"
    : elementFields?.kind === "button" ? "Button"
    : elementFields?.kind === "card" ? "Card"
    : elementFields ? "Typography" : "Section settings";
  const save = async (action: "publish" | "unpublish" | "draft") => {
    const current = getCmsState().pages.find(row => row.id === page.id) ?? page;
    const status: Page["status"] = action === "publish" ? "published" : "draft";
    setSavingPage(true);
    try {
      const saved = demoMode ? { ...current, status, live: action === "publish" || (action === "draft" && (current.live === true || current.status === "published")) }
        : await writePage(current.id, {
          sections: current.sections, title: current.title, seoTitle: current.seoTitle, seoDescription: current.seoDescription,
          status, unpublish: action === "unpublish",
        });
      if (!saved) throw new Error("Save failed");
      mutate(state => updatePage(state, current.id, latest => latest === current ? saved : { ...latest, live: Boolean(saved.live) }));
      toast.success(action === "publish" ? "Page published" : action === "unpublish" ? "Page unpublished" : "Draft saved");
    } catch {
      toast.error("Page changes could not be saved");
    } finally {
      setSavingPage(false);
    }
  };
  const focusProperties = () => {
    switchPanel("Settings");
    requestAnimationFrame(() => inspector.current?.focus());
  };
  const openEntry = () => {
    if (activeTarget?.scope !== "entry") return;
    const entry = s.entries.find(row => row.id === activeTarget.id && row.siteId === site.id);
    if (!entry) return;
    setEntryDraft(null);
    setEntryEdit({ entry, ...(activeTarget.field ? { field: activeTarget.field } : {}) });
  };
  const closeEntry = () => {
    setEntryEdit(null);
    setEntryDraft(null);
  };
  const entryModule = entryEdit && modules.find(module => module.id === entryEdit.entry.moduleId);
  const previewState = entryDraft ? { ...s, entries: s.entries.map(row => row.id === entryDraft.id ? entryDraft : row) } : s;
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
      <PageHeader
        title="Pages"
        description="Edit your draft here. Publish when you’re ready to share it."
        actions={
          <Button asChild variant="outline">
            <Link to="/preview/$siteSlug" params={{ siteSlug }} search={{ from: "pages" }}><Eye />Preview site</Link>
          </Button>
        }
      />
      <div data-visual-controls className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3 shadow-soft">
        <div className="flex min-w-0 flex-1 basis-60 items-center gap-3">
          <FileText className="ml-1 size-5 shrink-0 text-muted-foreground" />
          <select aria-label="Current page" className="h-10 min-w-0 flex-1 cursor-pointer rounded-md border bg-background px-3 text-sm font-medium sm:max-w-64" value={page.id} onChange={event => selectPage(event.target.value)}>
            {pages.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
          <StatusBadge status={page.status} />
        </div>
        <div className="flex flex-wrap gap-2">
          {(page.live || page.status === "published") && <Button variant="ghost" disabled={savingPage} onClick={() => save("unpublish")}>Unpublish</Button>}
          <Button variant="outline" disabled={savingPage} onClick={() => save("draft")}>Save draft</Button>
          {page.status === "draft" && <Button disabled={savingPage} onClick={() => save("publish")}>Publish</Button>}
        </div>
      </div>
      <div ref={panels} className="scroll-mt-16">
      <div data-visual-controls role="group" aria-label="Editor panels" className="sticky top-14 z-10 mb-3 grid grid-cols-3 rounded-lg border bg-muted p-1 xl:hidden">
        {["Sections", "Canvas", "Settings"].map(name => <Button key={name} variant={panel === name ? "outline" : "ghost"} aria-pressed={panel === name} onClick={() => switchPanel(name)}>{name}</Button>)}
      </div>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(210px,1fr)_minmax(0,2.3fr)_minmax(280px,1.3fr)]">
        <div className={cn("xl:contents", panel !== "Sections" && "hidden")}>
          <div className="min-w-0 space-y-3 self-start xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto" data-visual-controls>
          <button type="button" onClick={editHeader} aria-pressed={headerSelected}
            className="flex w-full items-center gap-3 rounded-xl border bg-card p-4 text-left shadow-soft hover:bg-accent aria-pressed:border-brand aria-pressed:bg-brand-soft">
            <PanelTop className="size-5 shrink-0 text-brand"/>
            <span className="min-w-0"><span className="block text-sm font-semibold">Header</span><span className="block text-xs text-muted-foreground">Logo &amp; site name</span></span>
          </button>
          <SectionOutline key={page.id} sections={page.sections} selectedId={selected?.id} library={library}
            onSelect={editSection} onInsert={insert} onDrop={drop} onToggle={toggleVisibility}/>
          </div>
        </div>
        <div className={cn("min-w-0 xl:contents", panel !== "Canvas" && "hidden")}>
        <BuilderCanvas drop={drop} controls={
          <div data-visual-controls role="group" aria-label="Editing mode" className="flex flex-wrap gap-1">
            <Button size="sm" variant={visual ? "ghost" : "secondary"} aria-pressed={!visual} onClick={() => setVisual(false)}>Form</Button>
            <Button size="sm" variant={visual ? "secondary" : "ghost"} aria-pressed={visual} onClick={() => { if (selected) selectSection(selected.id); setVisual(true); }}>Visual</Button>
            <Button variant="ghost" size="icon-sm" title="Undo" aria-label="Undo" onClick={history.undo} disabled={!history.canUndo}><Undo2 /></Button>
            <Button variant="ghost" size="icon-sm" title="Redo" aria-label="Redo" onClick={history.redo} disabled={!history.canRedo}><Redo2 /></Button>
          </div>
        }>
          <VisualCanvas
            key={page.id}
            enabled={editing}
            selected={activeTarget}
            select={selectTarget}
            label={label}
            inline={inlineField ? { ...inlineField, multiline: elementFields?.kind === "text" && elementFields.key === "body" } : undefined}
            focusProperties={focusProperties}
            parent={parentId ? () => selectSection(parentId) : undefined}
          >
            <SiteRenderer onEditHeader={editHeader} state={previewState} site={site} page={page} mode="preview" editing={editing}
              {...(!editing ? { selectedSectionId: selected?.id, onSelectSection: editSection } : {})}
              onNavigate={slug => {
                const targetPage = pages.find(item => item.slug === slug);
                if (targetPage) selectPage(targetPage.id);
              }}
            />
          </VisualCanvas>
        </BuilderCanvas>
        </div>
        <div className={cn("min-w-0 space-y-4 xl:block",panel !== "Settings" && "hidden")} data-visual-controls>
          <div className="rounded-xl border bg-card p-4 shadow-soft">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 ref={inspector} tabIndex={-1} className="text-sm font-semibold">{headerSelected ? "Header" : editing ? (activeTarget ? label : "Visual editor") : "Section settings"}</h2>
              {parentId ? <Button size="sm" variant="ghost" onClick={() => selectSection(parentId)}>Select section</Button> : null}
            </div>
            {headerSelected ? <HeaderFields key={site.id} site={site} media={media} canManage={canManage}/> : fields && selected ? (
              <div className="space-y-4">
                <p className="truncate border-b pb-3 text-sm text-muted-foreground">{selected.props["title"] || selected.defId}</p>
                {elementFields ? <SectionElementFields key={activeTarget ? editorId(activeTarget) : selected.id} {...fields} element={elementFields} />
                  : <>
                    <SectionFields key={selected.id} {...fields} />
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Button size="sm" variant="outline" disabled={selected === page.sections[0]} onClick={() => move(selected.id, -1)}><ArrowUp className="size-3.5" />Up</Button>
                      <Button size="sm" variant="outline" disabled={selected === page.sections.at(-1)} onClick={() => move(selected.id, 1)}><ArrowDown className="size-3.5" />Down</Button>
                      <Button size="sm" variant="outline" onClick={() => duplicate(selected)}><Copy />Duplicate</Button>
                      <Button size="sm" variant="destructive" onClick={() => {
                        setSections(arr => arr.filter(section => section.id !== selected.id));
                        setSelectedId("");
                        selectTarget(null);
                      }}><Trash2 />Remove</Button>
                    </div>
                  </>}
              </div>
            ) : activeTarget && activeTarget.scope !== "section" ? <VisualRecordFields target={activeTarget} site={site} pages={pages}
              canManage={canManage} openEntry={openEntry} />
              : <p className="text-sm text-muted-foreground">{editing ? "Select an element in the preview or choose a section from the list." : "Select a section."}</p>}
          </div>
          <details className="space-y-3 rounded-xl border bg-card p-4 shadow-soft">
            <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium"><History className="size-4"/>History & snapshots</summary>
          <VersionHistory key={page.id} kind="pages" siteId={site.id} id={page.id}/>
          <Panel title="Named snapshots" description="Save a named snapshot, then restore it in one click.">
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
                      selectTarget(null);
                      mutate((st) => restorePageRevision(st, r.id));
                      persistPagePatch(pageIdValue, { sections: r.snapshot.sections, updatedAt: new Date().toISOString().slice(0, 10), title: r.snapshot.title, seoTitle: r.snapshot.seoTitle, seoDescription: r.snapshot.seoDescription, status: "draft" });
                      toast("Snapshot loaded as draft");
                    }}>Restore</Button>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
          </details>
        </div>
      </div>
      </div>
      {entryEdit && entryModule ? <EntryForm key={entryEdit.entry.id} entry={entryEdit.entry} media={media} module={entryModule}
        initialField={entryEdit.field} onPreview={data => setEntryDraft({ ...entryEdit.entry, data })} onClose={closeEntry}
        onSave={async entry => {
          try {
            const saved = demoMode ? { ...entry, live: entry.status === "published" || (entry.live === true || entryEdit.entry.status === "published") }
              : await patchEntry(entry.id, entry);
            if (!saved) throw new Error("Missing entry");
            mutate(state => upsertEntry(state, saved));
            closeEntry();
            toast.success("Entry saved");
          } catch {
            toast.error("Entry not saved");
          }
        }}
      /> : null}
    </>
  );
}
