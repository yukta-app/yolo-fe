import { validScale } from "./theme-settings";
import { validDesign } from "./design";
import { apiUpload, apiGet } from "@/lib/api";
import {createRecord,updateRecord,deleteRecord} from "./mutations";
import { FIELD_TYPES } from "./types";
import type { Activity, DomainVerification, Entry, EntryValue, FieldDef, FooterColumn, FooterConfig, FormDef, FormFieldDef, IndustryDef, Inquiry, MediaFile, ModuleDef, NavItem, Page, PageRevision, Section, SectionItem, TemplateDef, TemplateKit, Theme, User, UserRole, Website } from "./types";

export async function fetchWebsites(): Promise<Website[]> {
  const data = await apiGet("/websites");
  return isWebsiteList(data) ? data : [];
}

export async function fetchWebsiteBySlug(slug: string): Promise<Website | undefined> {
  const data = await apiGet(`/websites/${encodeURIComponent(slug)}`);
  return isWebsite(data) ? data : undefined;
}

export async function createWebsite(input: Website): Promise<Website | undefined> {
  const data = await createRecord("/websites", input);
  return isWebsite(data) ? data : undefined;
}

export async function patchWebsite(id: string, patch: Partial<Website>): Promise<Website | undefined> {
  const data = await updateRecord(`/websites/${encodeURIComponent(id)}`, patch);
  return isWebsite(data) ? data : undefined;
}

export async function fetchPages(siteId: string): Promise<Page[]> {
  const data = await apiGet(`/pages?siteId=${encodeURIComponent(siteId)}`);
  return isPageList(data) ? data : [];
}

export async function createPage(input: Page): Promise<Page | undefined> {
  const data = await createRecord("/pages", input);
  return isPage(data) ? data : undefined;
}

export async function patchPage(id: string, patch: Partial<Page> & {restoreId?:string;unpublish?:boolean}): Promise<Page | undefined> {
  const data = await updateRecord(`/pages/${encodeURIComponent(id)}`, patch);
  return isPage(data) ? data : undefined;
}

export async function fetchEntries(siteId: string): Promise<Entry[]> {
  const data = await apiGet(`/content?siteId=${encodeURIComponent(siteId)}`);
  return isEntryList(data) ? data : [];
}

export async function createEntry(input: Entry): Promise<Entry | undefined> {
  const data = await createRecord("/content", input);
  return isEntry(data) ? data : undefined;
}

export async function patchEntry(id: string, patch: Partial<Entry> & {unpublish?:boolean}): Promise<Entry | undefined> {
  const data = await updateRecord(`/content/${encodeURIComponent(id)}`, patch);
  return isEntry(data) ? data : undefined;
}

export async function deleteEntry(id: string): Promise<void> {
  await deleteRecord(`/content/${encodeURIComponent(id)}`);
}

export async function fetchIndustries(): Promise<IndustryDef[]> {
  const data = await apiGet("/industries");
  return Array.isArray(data) && data.every(isIndustry) ? data : [];
}

export async function createIndustry(input: IndustryDef): Promise<IndustryDef | undefined> {
  const data = await createRecord("/industries", input);
  return isIndustry(data) ? data : undefined;
}

export async function patchIndustry(id: string, patch: Partial<IndustryDef>): Promise<IndustryDef | undefined> {
  const data = await updateRecord(`/industries/${encodeURIComponent(id)}`, patch);
  return isIndustry(data) ? data : undefined;
}

export async function fetchTemplates(): Promise<TemplateDef[]> {
  const data = await apiGet("/templates");
  return Array.isArray(data) && data.every(isTemplate) ? data : [];
}

export async function patchTemplate(id: string, patch: Partial<TemplateDef>): Promise<TemplateDef | undefined> {
  const data = await updateRecord(`/templates/${encodeURIComponent(id)}`, patch);
  return isTemplate(data) ? data : undefined;
}

export async function fetchModules(): Promise<ModuleDef[]> {
  const data = await apiGet("/modules");
  return Array.isArray(data) && data.every(isModuleDef) ? data : [];
}

export async function createModule(input: ModuleDef): Promise<ModuleDef | undefined> {
  const data = await createRecord("/modules", input);
  return isModuleDef(data) ? data : undefined;
}

export async function patchModule(id: string, patch: Partial<ModuleDef>): Promise<ModuleDef | undefined> {
  const data = await updateRecord(`/modules/${encodeURIComponent(id)}`, patch);
  return isModuleDef(data) ? data : undefined;
}

export async function fetchUsers(): Promise<User[]> {
  const data = await apiGet("/users");
  return Array.isArray(data) && data.every(isUser) ? data : [];
}

export async function createUser(input: User): Promise<User | undefined> {
  const data = await createRecord("/users", input);
  return isUser(data) ? data : undefined;
}

export async function patchUser(id: string, patch: Partial<User>): Promise<User | undefined> {
  const data = await updateRecord(`/users/${encodeURIComponent(id)}`, patch);
  return isUser(data) ? data : undefined;
}

export async function fetchActivity(): Promise<Activity[]> {
  const data = await apiGet("/activity");
  return Array.isArray(data) && data.every(isActivity) ? data : [];
}

export async function createActivity(input: Activity): Promise<Activity | undefined> {
  const data = await createRecord("/activity", input);
  return isActivity(data) ? data : undefined;
}

export async function fetchMedia(siteId: string): Promise<MediaFile[]> {
  const data = await apiGet(`/media?siteId=${encodeURIComponent(siteId)}`);
  return Array.isArray(data) && data.every(isMediaFile) ? data : [];
}

export async function createMedia(input: MediaFile): Promise<MediaFile | undefined> {
  const data = await createRecord("/media", input);
  return isMediaFile(data) ? data : undefined;
}

export async function patchMedia(id: string, patch: Partial<MediaFile>): Promise<MediaFile | undefined> {
  const data = await updateRecord(`/media/${encodeURIComponent(id)}`, patch);
  return isMediaFile(data) ? data : undefined;
}

export async function deleteMedia(id: string): Promise<void> {
  await deleteRecord(`/media/${encodeURIComponent(id)}`);
}

export async function fetchInquiries(siteId: string): Promise<Inquiry[]> {
  const data = await apiGet(`/inquiries?siteId=${encodeURIComponent(siteId)}`);
  return Array.isArray(data) && data.every(isInquiry) ? data : [];
}

export async function uploadMedia(siteId:string,file:File,folder:string) {
  const body=new FormData();
  body.set("file",file);
  body.set("folder",folder);
  const result=await apiUpload("/media/upload?siteId="+encodeURIComponent(siteId),body);
  if(!isMediaFile(result) || result.siteId!==siteId) throw new Error("Invalid upload response");
  return result;
}

export async function createInquiry(input:FormData): Promise<Inquiry | undefined> {
  const data = await apiUpload("/inquiries", input);
  return isInquiry(data) ? data : undefined;
}

export async function fetchForms(siteId: string): Promise<FormDef[]> {
  const data = await apiGet(`/forms?siteId=${encodeURIComponent(siteId)}`);
  return Array.isArray(data) && data.every(isFormDef) ? data : [];
}

export async function createForm(input: FormDef): Promise<FormDef | undefined> {
  const data = await createRecord("/forms", input);
  return isFormDef(data) ? data : undefined;
}

export async function patchForm(id: string, patch: Partial<FormDef>): Promise<FormDef | undefined> {
  const data = await updateRecord(`/forms/${encodeURIComponent(id)}`, patch);
  return isFormDef(data) ? data : undefined;
}

export async function deleteForm(id: string): Promise<void> {
  await deleteRecord(`/forms/${encodeURIComponent(id)}`);
}

export async function fetchRevisions(siteId: string): Promise<PageRevision[]> {
  const data = await apiGet(`/revisions?siteId=${encodeURIComponent(siteId)}`);
  return Array.isArray(data) && data.every(isPageRevision) ? data : [];
}

export async function createRevision(input: PageRevision): Promise<PageRevision | undefined> {
  const data = await createRecord("/revisions", input);
  return isPageRevision(data) ? data : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every((item) => typeof item === "string");
}

function isTheme(value: unknown): value is Theme {
  if (!isRecord(value)) return false;
  const { radius, buttonStyle, spacing } = value;
  return validScale(value["scale"]) && validDesign(value["design"]) && (value["logoUrl"] === undefined || typeof value["logoUrl"] === "string")
    && typeof value["primary"] === "string"
    && typeof value["secondary"] === "string"
    && typeof value["accent"] === "string"
    && typeof value["background"] === "string"
    && typeof value["text"] === "string"
    && typeof value["headingFont"] === "string"
    && typeof value["bodyFont"] === "string"
    && typeof radius === "number"
    && (buttonStyle === "solid" || buttonStyle === "outline" || buttonStyle === "pill")
    && (spacing === "compact" || spacing === "comfortable" || spacing === "spacious");
}

function isNavItem(value: unknown): value is NavItem {
  if (!isRecord(value)) return false;
  if (typeof value["id"] !== "string" || typeof value["label"] !== "string" || typeof value["pageSlug"] !== "string" || typeof value["visible"] !== "boolean") return false;
  return value["children"] === undefined || (Array.isArray(value["children"]) && value["children"].every(isNavItem));
}

function isFooterColumn(value: unknown): value is FooterColumn {
  if (!isRecord(value)) return false;
  if (typeof value["id"] !== "string" || typeof value["title"] !== "string" || !Array.isArray(value["links"])) return false;
  return value["links"].every((link) => isRecord(link) && typeof link["id"] === "string" && typeof link["label"] === "string" && typeof link["pageSlug"] === "string");
}

function isFooter(value: unknown): value is FooterConfig {
  return isRecord(value) && ["bio","address","phone","email","hours"].every(key => value[key] === undefined || typeof value[key] === "string") && Array.isArray(value["columns"]) && value["columns"].every(isFooterColumn) && typeof value["note"] === "string";
}

function isDomainVerification(value: unknown): value is DomainVerification {
  return isRecord(value)
    && typeof value["token"] === "string"
    && typeof value["txtName"] === "string"
    && (value["status"] === "unverified" || value["status"] === "verified")
    && typeof value["verifiedAt"] === "string";
}

export function isWebsite(value: unknown): value is Website {
  if (!isRecord(value)) return false;
  if (value["footer"] === null) delete value["footer"];
  if (value["domainVerification"] === null) delete value["domainVerification"];
  if (typeof value["id"] !== "string" || typeof value["name"] !== "string" || typeof value["slug"] !== "string" || typeof value["industryId"] !== "string" || typeof value["templateId"] !== "string") return false;
  if (value["status"] !== "published" && value["status"] !== "draft" && value["status"] !== "suspended" && value["status"] !== "archived") return false;
  if (!isStringList(value["modules"]) || typeof value["ownerId"] !== "string" || typeof value["tagline"] !== "string" || typeof value["description"] !== "string") return false;
  if (typeof value["address"] !== "string" || typeof value["phone"] !== "string" || typeof value["email"] !== "string" || typeof value["hours"] !== "string") return false;
  if (!isStringRecord(value["social"]) || !isTheme(value["theme"]) || typeof value["customDomain"] !== "string") return false;
  if (!Array.isArray(value["nav"]) || !value["nav"].every(isNavItem) || typeof value["createdAt"] !== "string") return false;
  if (value["domainVerification"] !== undefined && !isDomainVerification(value["domainVerification"])) return false;
  return value["footer"] === undefined || isFooter(value["footer"]);
}

function isWebsiteList(value: unknown): value is Website[] {
  return Array.isArray(value) && value.every(isWebsite);
}

function isSectionItem(value: unknown): value is SectionItem {
  return isRecord(value) && typeof value["title"] === "string" && typeof value["text"] === "string";
}

function isSection(value: unknown): value is Section {
  if (!isRecord(value)) return false;
  return typeof value["id"] === "string"
    && typeof value["defId"] === "string"
    && typeof value["type"] === "string"
    && typeof value["variant"] === "string"
    && (value["tone"] === "default" || value["tone"] === "muted" || value["tone"] === "primary" || value["tone"] === "dark")
    && typeof value["hidden"] === "boolean"
    && isStringRecord(value["props"])
    && Array.isArray(value["items"]) && value["items"].every(isSectionItem);
}

function isPage(value: unknown): value is Page {
  if (!isRecord(value)) return false;
  return typeof value["id"] === "string"
    && typeof value["siteId"] === "string"
    && typeof value["title"] === "string"
    && typeof value["slug"] === "string"
    && (value["status"] === "draft" || value["status"] === "published")
    && typeof value["seoTitle"] === "string"
    && typeof value["seoDescription"] === "string"
    && Array.isArray(value["sections"]) && value["sections"].every(isSection)
    && typeof value["updatedAt"] === "string";
}

export function isPageList(value: unknown): value is Page[] {
  return Array.isArray(value) && value.every(isPage);
}

function isEntryValue(value: unknown): value is EntryValue {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean";
}

export function isEntry(value: unknown): value is Entry {
  if (!isRecord(value)) return false;
  if (typeof value["id"] !== "string" || typeof value["siteId"] !== "string" || typeof value["moduleId"] !== "string") return false;
  if (value["status"] !== "draft" && value["status"] !== "published" && value["status"] !== "scheduled") return false;
  if (typeof value["featured"] !== "boolean" || !isRecord(value["data"])) return false;
  return Object.values(value["data"]).every(isEntryValue);
}

function isEntryList(value: unknown): value is Entry[] {
  return Array.isArray(value) && value.every(isEntry);
}

function isFieldType(value: unknown): value is FieldDef["type"] {
  return typeof value === "string" && FIELD_TYPES.some((type) => type === value);
}

function isFieldDef(value: unknown): value is FieldDef {
  return isRecord(value)
    && typeof value["name"] === "string"
    && typeof value["label"] === "string"
    && isFieldType(value["type"])
    && typeof value["required"] === "boolean"
    && isStringList(value["options"]);
}

function isModuleDef(value: unknown): value is ModuleDef {
  return isRecord(value)
    && typeof value["id"] === "string"
    && typeof value["name"] === "string"
    && typeof value["singular"] === "string"
    && typeof value["group"] === "string"
    && typeof value["icon"] === "string"
    && typeof value["description"] === "string"
    && typeof value["layout"] === "string"
    && Array.isArray(value["fields"]) && value["fields"].every(isFieldDef);
}

function isIndustry(value: unknown): value is IndustryDef {
  return isRecord(value)
    && typeof value["id"] === "string"
    && typeof value["name"] === "string"
    && typeof value["description"] === "string"
    && typeof value["icon"] === "string"
    && isStringList(value["modules"])
    && isStringList(value["defaultPages"])
    && isStringList(value["templates"])
    && typeof value["active"] === "boolean";
}

function isTemplateKit(value: unknown): value is TemplateKit {
  return isRecord(value)
    && typeof value["header"] === "string"
    && typeof value["heading"] === "string"
    && typeof value["card"] === "string"
    && typeof value["align"] === "string"
    && typeof value["footer"] === "string";
}

function isTemplate(value: unknown): value is TemplateDef {
  return isRecord(value)
    && typeof value["id"] === "string"
    && typeof value["name"] === "string"
    && typeof value["category"] === "string"
    && typeof value["description"] === "string"
    && isStringList(value["highlights"])
    && isStringList(value["industries"])
    && isTemplateKit(value["kit"])
    && isTheme(value["theme"])
    && typeof value["demoSiteId"] === "string"
    && typeof value["active"] === "boolean";
}

function isUserRole(value: unknown): value is UserRole {
  return value === "Super Admin" || value === "Website Owner" || value === "Editor" || value === "Viewer";
}

export function isUser(value: unknown): value is User {
  return isRecord(value)
    && typeof value["id"] === "string"
    && typeof value["name"] === "string"
    && typeof value["email"] === "string"
    && isUserRole(value["role"])
    && isStringList(value["siteIds"])
    && (value["status"] === "Active" || value["status"] === "Invited");
}

function isActivity(value: unknown): value is Activity {
  return isRecord(value)
    && typeof value["id"] === "string"
    && typeof value["actor"] === "string"
    && typeof value["action"] === "string"
    && typeof value["target"] === "string"
    && typeof value["at"] === "string";
}

export function isMediaFile(value: unknown): value is MediaFile {
  return isRecord(value)
    && typeof value["id"] === "string"
    && typeof value["siteId"] === "string"
    && typeof value["name"] === "string"
    && typeof value["url"] === "string"
    && (value["kind"] === "image" || value["kind"] === "video" || value["kind"] === "document")
    && typeof value["folder"] === "string"
    && (value["caption"] === undefined || typeof value["caption"] === "string")
    && typeof value["alt"] === "string"
    && typeof value["size"] === "string";
}

function isInquiry(value: unknown): value is Inquiry {
  return isRecord(value)
    && typeof value["id"] === "string"
    && typeof value["siteId"] === "string"
    && typeof value["formId"] === "string"
    && typeof value["form"] === "string"
    && typeof value["name"] === "string"
    && typeof value["email"] === "string"
    && typeof value["message"] === "string"
    && isStringRecord(value["data"])
    && typeof value["at"] === "string";
}

function isFormFieldDef(value: unknown): value is FormFieldDef {
  return isRecord(value)
    && typeof value["id"] === "string"
    && typeof value["label"] === "string"
    && (value["type"] === "text" || value["type"] === "email" || value["type"] === "phone" || value["type"] === "file" || value["type"] === "longtext" || value["type"] === "select")
    && typeof value["required"] === "boolean"
    && isStringList(value["options"]);
}

function isFormDef(value: unknown): value is FormDef {
  return isRecord(value)
    && typeof value["id"] === "string"
    && typeof value["siteId"] === "string"
    && typeof value["name"] === "string"
    && typeof value["slug"] === "string"
    && typeof value["description"] === "string"
    && Array.isArray(value["fields"]) && value["fields"].every(isFormFieldDef)
    && typeof value["submitLabel"] === "string"
    && typeof value["successMessage"] === "string"
    && typeof value["notifyEmail"] === "string"
    && typeof value["enabled"] === "boolean";
}

function isPageRevision(value: unknown): value is PageRevision {
  return isRecord(value)
    && typeof value["id"] === "string"
    && typeof value["pageId"] === "string"
    && typeof value["siteId"] === "string"
    && typeof value["at"] === "string"
    && typeof value["note"] === "string"
    && isPage(value["snapshot"]);
}

export async function fetchPublished(slug:string) {
  const data = await apiGet("/public/sites/"+encodeURIComponent(slug));
  if (!isRecord(data)) return undefined;
  const {website,pages,entries,forms,templates,modules} = data;
  if (!isWebsite(website) || !isPageList(pages) || !isEntryList(entries)
    || !Array.isArray(forms) || !forms.every(isFormDef) || !Array.isArray(templates) || !templates.every(isTemplate)
    || !Array.isArray(modules) || !modules.every(isModuleDef)) return undefined;
  return {websites:[website],pages,entries,forms,templates,modules};
}
