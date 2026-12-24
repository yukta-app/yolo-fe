import { themeWithLogo } from "@/lib/cms/branding";
import { toast } from "sonner";
import { demoMode } from "../auth";
import { emptyPublicState } from "./live";
import { useSyncExternalStore } from "react";

import { SEED } from "./seed";
import { createForm, createIndustry, createModule, createRevision, deleteForm, deleteMedia, fetchActivity, fetchEntries, fetchForms, fetchIndustries, fetchInquiries, fetchMedia, fetchModules, fetchPages, fetchRevisions, fetchTemplates, fetchUsers, fetchWebsites, patchForm, patchIndustry, patchMedia, patchModule, patchPage, patchTemplate, patchWebsite } from "./api";
import type { Activity, Theme, CmsState, Entry, FormDef, IndustryDef, Inquiry, MediaFile, ModuleDef, Page, PageRevision, Section, TemplateDef, Website } from "./types";

export { buildDefaultPages, navFromPages, slugify } from "./factory";

const initialState = demoMode ? SEED : emptyPublicState;
let state: CmsState = initialState;
let websiteSync: Promise<void> | undefined;
const syncingSites = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCmsState(): CmsState {
  return state;
}

function emit() {
  listeners.forEach((l) => l());
}

function replaceSiteRecords<T extends { id: string; siteId: string }>(current: T[], siteId: string, incoming: T[]): T[] {
  return [...current.filter((item) => item.siteId !== siteId), ...incoming];
}

export async function syncWebsites() {
  if (typeof window === "undefined" || demoMode) return;
  websiteSync ??= Promise.all([
    fetchWebsites(),
    fetchIndustries(),
    fetchTemplates(),
    fetchModules(),
    fetchUsers(),
    fetchActivity(),
  ]).then(([websites, industries, templates, modules, users, activity]) => {
    state = {
      ...state,
      websites: websites.length > 0 ? websites : state.websites,
      industries: industries.length > 0 ? industries : state.industries,
      templates: templates.length > 0 ? templates : state.templates,
      modules: modules.length > 0 ? modules : state.modules,
      users: users.length > 0 ? users : state.users,
      activity: activity.length > 0 ? activity : state.activity,
    };
    return emit();
  }).catch((error: unknown) => {
    websiteSync = undefined;
    throw error;
  });
  return websiteSync;
}

export async function syncSiteData(siteId: string) {
  if (typeof window === "undefined" || demoMode || !siteId) return;
  const currentSync = syncingSites.get(siteId);
  if (currentSync) return currentSync;
  const originalPages = new Map(state.pages.map(page => [page.id, page]));
  const savingPages = new Set([...pendingPagePatches.keys(), ...pageWrites.keys()]);
  const sync = Promise.all([
    fetchPages(siteId),
    fetchEntries(siteId),
    fetchMedia(siteId),
    fetchInquiries(siteId),
    fetchForms(siteId),
    fetchRevisions(siteId),
  ]).then(([pages, entries, media, inquiries, forms, revisions]) => {
    state = {
      ...state,
      pages: pages.length > 0 ? replaceSiteRecords(state.pages, siteId, pages.map(page => {
        const current = state.pages.find(row => row.id === page.id);
        return current && (savingPages.has(page.id) || pendingPagePatches.has(page.id) || pageWrites.has(page.id) || current !== originalPages.get(page.id))
          ? current
          : page;
      })) : state.pages,
      entries: entries.length > 0 ? replaceSiteRecords(state.entries, siteId, entries) : state.entries,
      media: media.length > 0 ? replaceSiteRecords(state.media, siteId, media) : state.media,
      inquiries: inquiries.length > 0 ? replaceSiteRecords(state.inquiries, siteId, inquiries) : state.inquiries,
      forms: forms.length > 0 ? replaceSiteRecords(state.forms, siteId, forms) : state.forms,
      pageRevisions: revisions.length > 0 ? replaceSiteRecords(state.pageRevisions, siteId, revisions) : state.pageRevisions,
    };
    return emit();
  }).finally(() => {
    syncingSites.delete(siteId);
  });
  syncingSites.set(siteId, sync);
  return sync;
}

/** Publish an optimistic change to dashboard subscribers. */
export function mutate(fn: (s: CmsState) => CmsState) {
  state = fn(state);
  emit();
}

export function useCms(): CmsState {
  return useSyncExternalStore(subscribe, getCmsState, () => initialState);
}

const siteWrites=new Map<string,Promise<void>>();

const pendingWebsitePatches = new Map<string, { patch: Partial<Website>; timer: ReturnType<typeof setTimeout> }>();

export function persistWebsitePatch(siteId: string, patch: Partial<Website>, debounce = false) {
  if (demoMode) return;
  const pending = pendingWebsitePatches.get(siteId);
  if (pending) {
    clearTimeout(pending.timer);
    pendingWebsitePatches.delete(siteId);
  }
  patch = { ...pending?.patch, ...patch };
  if (debounce) {
    const timer = setTimeout(() => persistWebsitePatch(siteId, {}), 450);
    pendingWebsitePatches.set(siteId, { patch, timer });
    return;
  }
  queueWebsitePatch(siteId,patch).catch(()=>{toast.error("Website changes were not saved");});
}

export async function writeWebsiteTheme(siteId:string,theme:Theme) {
  if (demoMode) return;
  const pending = pendingWebsitePatches.get(siteId);
  if (pending) {
    clearTimeout(pending.timer);
    pendingWebsitePatches.delete(siteId);
  }
  await queueWebsitePatch(siteId,{ ...pending?.patch, theme });
}

function queueWebsitePatch(siteId:string,patch:Partial<Website>){
  const previous=siteWrites.get(siteId) ?? Promise.resolve();
  const next=previous.catch(()=>undefined).then(async()=>{
    if (!await patchWebsite(siteId,patch)) throw new Error("Missing confirmation");
    return undefined;
  });
  siteWrites.set(siteId,next);
  next.finally(()=>{if(siteWrites.get(siteId)===next) siteWrites.delete(siteId);}).catch(()=>undefined);
  return next;
}

const pageWrites=new Map<string,Promise<Page|undefined>>();
const pendingPagePatches = new Map<string, { patch: Partial<Page>; timer: ReturnType<typeof setTimeout> }>();

function flushPagePatch(id: string) {
  const pending = pendingPagePatches.get(id);
  if (!pending) return;
  pendingPagePatches.delete(id);
  clearTimeout(pending.timer);
  saveDraft(id, pending.patch);
}
export function writePage(id:string,patch:Partial<Page> & {restoreId?:string;unpublish?:boolean}){
  const pending = pendingPagePatches.get(id);
  if (pending && patch.sections === pending.patch.sections && patch.sections !== undefined) {
    clearTimeout(pending.timer);
    pendingPagePatches.delete(id);
    patch = { ...pending.patch, ...patch };
  } else {
    flushPagePatch(id);
  }
  const previous=pageWrites.get(id) ?? Promise.resolve(undefined);
  const next=previous.catch(()=>undefined).then(()=>patchPage(id,patch));
  pageWrites.set(id,next);
  const done=()=>{if(pageWrites.get(id)===next) pageWrites.delete(id);};
  next.finally(done).catch(()=>undefined);
  return next;
}

export function persistPagePatch(id: string, patch: Partial<Page>, debounce = false) {
  mutate(state=>updatePage(state,id,page=>({...page,live:page.live || page.status==="published",status:"draft"})));
  if (demoMode) return;
  if (debounce) {
    const pending = pendingPagePatches.get(id);
    if (pending) clearTimeout(pending.timer);
    const timer = setTimeout(() => flushPagePatch(id), 450);
    pendingPagePatches.set(id, { patch: { ...pending?.patch, ...patch }, timer });
    return;
  }
  saveDraft(id, patch);
}

function saveDraft(id: string, patch: Partial<Page>) {
  writePage(id,patch).then(page=>{
    if(!page) toast.error("Draft could not be confirmed");
  }).catch(()=>toast.error("Draft not saved"));
}

export function persistMediaPatch(id: string, patch: Partial<MediaFile>) {
  void patchMedia(id, patch).catch(()=>toast.error("Changes could not be saved"));
}

export function persistMediaDelete(id: string) {
  void deleteMedia(id).catch(()=>toast.error("Changes could not be saved"));
}

const formWrites=new Map<string,Promise<void>>();
export function persistForm(form: FormDef,existing:boolean) {
  if(demoMode) return;
  const previous=formWrites.get(form.id) ?? Promise.resolve();
  const next=previous.then(async()=>{
    const saved=existing ? await patchForm(form.id,form) : await createForm(form);
    if(!saved) throw new Error("Form save not confirmed");
    return undefined;
  }).catch(()=>{toast.error("Form not saved");});
  formWrites.set(form.id,next);
  next.finally(()=>{if(formWrites.get(form.id)===next) formWrites.delete(form.id);}).catch(()=>undefined);
}

export function persistFormDelete(id: string) {
  if(demoMode) return;
  void (formWrites.get(id) ?? Promise.resolve()).then(()=>deleteForm(id)).catch(()=>toast.error("Changes could not be saved"));
}

export function persistRevision(revision: PageRevision) {
  void createRevision(revision).catch(()=>toast.error("Changes could not be saved"));
}

export function persistModule(module: ModuleDef) {
  void createModule(module).catch(() => {
    void patchModule(module.id, module).catch(()=>toast.error("Changes could not be saved"));
  });
}

export function persistIndustry(industry: IndustryDef) {
  void createIndustry(industry).catch(() => {
    void patchIndustry(industry.id, industry).catch(()=>toast.error("Changes could not be saved"));
  });
}

export function persistIndustryPatch(id: string, patch: Partial<IndustryDef>) {
  void patchIndustry(id, patch).catch(()=>toast.error("Changes could not be saved"));
}

export function persistTemplatePatch(id: string, patch: Partial<TemplateDef>) {
  void patchTemplate(id, patch).catch(()=>toast.error("Changes could not be saved"));
}

export function newId(): string {
  return crypto.randomUUID().slice(0, 8);
}

// ---- Pure state changes -------------------------------------------------

export function updateSite(s: CmsState, siteId: string, patch: Partial<Website>): CmsState {
  return { ...s, websites: s.websites.map((w) => (w.id === siteId ? { ...w, ...patch } : w)) };
}

/** Turning a module off only hides it: its entries stay in place. */
export function setModuleEnabled(s: CmsState, siteId: string, moduleId: string, enabled: boolean): CmsState {
  return {
    ...s,
    websites: s.websites.map((w) => {
      if (w.id !== siteId) return w;
      const without = w.modules.filter((m) => m !== moduleId);
      return { ...w, modules: enabled ? [...without, moduleId] : without };
    }),
  };
}

/** Changing the template swaps the look only: pages, sections and entries are untouched. */
export function changeTemplate(s: CmsState, siteId: string, templateId: string, applyTheme: boolean): CmsState {
  const template = s.templates.find((t) => t.id === templateId);
  if (!template) return s;
  return {
    ...s,
    websites: s.websites.map((w) =>
      w.id === siteId ? { ...w, templateId, theme: applyTheme ? themeWithLogo(template.theme, w.theme) : w.theme } : w,
    ),
  };
}

export function upsertEntry(s: CmsState, entry: Entry): CmsState {
  const exists = s.entries.some((e) => e.id === entry.id);
  return { ...s, entries: exists ? s.entries.map((e) => (e.id === entry.id ? entry : e)) : [entry, ...s.entries] };
}

export function removeEntry(s: CmsState, entryId: string): CmsState {
  return { ...s, entries: s.entries.filter((e) => e.id !== entryId) };
}

export function updatePage(s: CmsState, pageId: string, fn: (p: Page) => Page): CmsState {
  return { ...s, pages: s.pages.map((p) => (p.id === pageId ? fn(p) : p)) };
}

export function updateSections(s: CmsState, pageId: string, fn: (sections: Section[]) => Section[]): CmsState {
  return updatePage(s, pageId, (p) => ({ ...p, sections: fn(p.sections) }));
}

export function logActivity(s: CmsState, entry: Omit<Activity, "id">, id: string): CmsState {
  return { ...s, activity: [{ ...entry, id }, ...s.activity] };
}

export function upsertModule(s: CmsState, module: ModuleDef): CmsState {
  const exists = s.modules.some((m) => m.id === module.id);
  return { ...s, modules: exists ? s.modules.map((m) => (m.id === module.id ? module : m)) : [...s.modules, module] };
}

export function addMedia(s: CmsState, file: MediaFile): CmsState {
  return { ...s, media: [file, ...s.media] };
}

export function updateMedia(s: CmsState, id: string, patch: Partial<MediaFile>): CmsState {
  return { ...s, media: s.media.map((m) => (m.id === id ? { ...m, ...patch } : m)) };
}

export function removeMedia(s: CmsState, id: string): CmsState {
  return { ...s, media: s.media.filter((m) => m.id !== id) };
}

export function upsertForm(s: CmsState, form: FormDef): CmsState {
  const exists = s.forms.some((f) => f.id === form.id);
  return { ...s, forms: exists ? s.forms.map((f) => (f.id === form.id ? form : f)) : [form, ...s.forms] };
}

export function addInquiry(s: CmsState, inquiry: Inquiry): CmsState {
  return { ...s, inquiries: [inquiry, ...s.inquiries] };
}

export function savePageRevision(s: CmsState, page: Page, note: string, id: string): CmsState {
  const rev: PageRevision = { id, pageId: page.id, siteId: page.siteId, at: new Date().toISOString(), note, snapshot: { ...page, sections: page.sections.map((sec) => ({ ...sec, props: { ...sec.props }, items: sec.items.map((i) => ({ ...i })) })) } };
  return { ...s, pageRevisions: [rev, ...s.pageRevisions].slice(0, 100) };
}

export function restorePageRevision(s: CmsState, revisionId: string): CmsState {
  const rev = s.pageRevisions.find((r) => r.id === revisionId);
  if (!rev) return s;
  return { ...s, pages: s.pages.map((p) => (p.id === rev.pageId ? { ...rev.snapshot, updatedAt: new Date().toISOString().slice(0, 10) } : p)) };
}

