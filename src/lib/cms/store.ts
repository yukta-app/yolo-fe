import { useSyncExternalStore } from "react";

import { SEED } from "./seed";
import { createActivity, createEntry, createForm, createIndustry, createInquiry, createMedia, createModule, createPage, createRevision, createUser, createWebsite, deleteEntry, deleteForm, deleteMedia, fetchActivity, fetchEntries, fetchForms, fetchIndustries, fetchInquiries, fetchMedia, fetchModules, fetchPages, fetchRevisions, fetchTemplates, fetchUsers, fetchWebsites, patchEntry, patchForm, patchIndustry, patchMedia, patchModule, patchPage, patchTemplate, patchUser, patchWebsite } from "./api";
import type { Activity, CmsState, Entry, FormDef, IndustryDef, Inquiry, MediaFile, ModuleDef, Page, PageRevision, Section, TemplateDef, User, Website } from "./types";

export { buildDefaultPages, navFromPages, slugify } from "./factory";

let state: CmsState = SEED;
let booted = false;
const syncingSites = new Set<string>();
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

function syncWebsites() {
  if (typeof window === "undefined" || booted) return;
  booted = true;
  void Promise.all([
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
    emit();
  }).catch(() => {});
}

export function syncSiteData(siteId: string) {
  if (typeof window === "undefined" || !siteId || syncingSites.has(siteId)) return;
  syncingSites.add(siteId);
  void Promise.all([
    fetchPages(siteId),
    fetchEntries(siteId),
    fetchMedia(siteId),
    fetchInquiries(siteId),
    fetchForms(siteId),
    fetchRevisions(siteId),
  ]).then(([pages, entries, media, inquiries, forms, revisions]) => {
    state = {
      ...state,
      pages: pages.length > 0 ? replaceSiteRecords(state.pages, siteId, pages) : state.pages,
      entries: entries.length > 0 ? replaceSiteRecords(state.entries, siteId, entries) : state.entries,
      media: media.length > 0 ? replaceSiteRecords(state.media, siteId, media) : state.media,
      inquiries: inquiries.length > 0 ? replaceSiteRecords(state.inquiries, siteId, inquiries) : state.inquiries,
      forms: forms.length > 0 ? replaceSiteRecords(state.forms, siteId, forms) : state.forms,
      pageRevisions: revisions.length > 0 ? replaceSiteRecords(state.pageRevisions, siteId, revisions) : state.pageRevisions,
    };
    emit();
  }).catch(() => {}).finally(() => {
    syncingSites.delete(siteId);
  });
}

/** Applies a change in the browser. Nothing is saved yet: a reload restores the sample data. */
export function mutate(fn: (s: CmsState) => CmsState) {
  state = fn(state);
  emit();
}

export function useCms(): CmsState {
  syncWebsites();
  return useSyncExternalStore(subscribe, getCmsState, () => SEED);
}

export function persistWebsite(site: Website) {
  void createWebsite(site).catch(() => {});
}

export function persistWebsitePatch(siteId: string, patch: Partial<Website>) {
  void patchWebsite(siteId, patch).catch(() => {});
}

export function persistPage(page: Page) {
  void createPage(page).catch(() => {
    void patchPage(page.id, page).catch(() => {});
  });
}

export function persistPagePatch(pageId: string, patch: Partial<Page>) {
  void patchPage(pageId, patch).catch(() => {});
}

export function persistEntry(entry: Entry) {
  void createEntry(entry).catch(() => {
    void patchEntry(entry.id, entry).catch(() => {});
  });
}

export function persistEntryPatch(entryId: string, patch: Partial<Entry>) {
  void patchEntry(entryId, patch).catch(() => {});
}

export function persistEntryDelete(entryId: string) {
  void deleteEntry(entryId).catch(() => {});
}

export function persistActivity(activity: Activity) {
  void createActivity(activity).catch(() => {});
}

export function persistMedia(file: MediaFile) {
  void createMedia(file).catch(() => {
    void patchMedia(file.id, file).catch(() => {});
  });
}

export function persistMediaPatch(id: string, patch: Partial<MediaFile>) {
  void patchMedia(id, patch).catch(() => {});
}

export function persistMediaDelete(id: string) {
  void deleteMedia(id).catch(() => {});
}

export function persistInquiry(inquiry: Inquiry) {
  void createInquiry(inquiry).catch(() => {});
}

export function persistForm(form: FormDef) {
  void createForm(form).catch(() => {
    void patchForm(form.id, form).catch(() => {});
  });
}

export function persistFormDelete(id: string) {
  void deleteForm(id).catch(() => {});
}

export function persistRevision(revision: PageRevision) {
  void createRevision(revision).catch(() => {});
}

export function persistModule(module: ModuleDef) {
  void createModule(module).catch(() => {
    void patchModule(module.id, module).catch(() => {});
  });
}

export function persistIndustry(industry: IndustryDef) {
  void createIndustry(industry).catch(() => {
    void patchIndustry(industry.id, industry).catch(() => {});
  });
}

export function persistIndustryPatch(id: string, patch: Partial<IndustryDef>) {
  void patchIndustry(id, patch).catch(() => {});
}

export function persistTemplatePatch(id: string, patch: Partial<TemplateDef>) {
  void patchTemplate(id, patch).catch(() => {});
}

export function persistUser(user: User) {
  void createUser(user).catch(() => {
    void patchUser(user.id, user).catch(() => {});
  });
}

export function persistUserPatch(id: string, patch: Partial<User>) {
  void patchUser(id, patch).catch(() => {});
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
      w.id === siteId ? { ...w, templateId, theme: applyTheme ? { ...template.theme } : w.theme } : w,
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

/** Copies a website with its pages and content into a new draft. */
export function duplicateWebsite(s: CmsState, siteId: string, id: string): CmsState {
  const source = s.websites.find((w) => w.id === siteId);
  if (!source) return s;
  const copy: Website = { ...source, id, name: `${source.name} (copy)`, slug: `${source.slug}-${id.slice(0, 4)}`, status: "draft", customDomain: "" };
  return {
    ...s,
    websites: [copy, ...s.websites],
    pages: [...s.pages, ...s.pages.filter((p) => p.siteId === siteId).map((p) => ({ ...p, id: `${id}-${p.id}`, siteId: id }))],
    entries: [...s.entries, ...s.entries.filter((e) => e.siteId === siteId).map((e) => ({ ...e, id: `${id}-${e.id}`, siteId: id }))],
  };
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

