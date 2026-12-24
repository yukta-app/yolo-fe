import type { ThemeScale } from "./theme-settings";
import type { DesignPart, PartDesign } from "./design";
export const FIELD_TYPES = [
  "text",
  "longtext",
  "richtext",
  "number",
  "currency",
  "boolean",
  "date",
  "email",
  "phone",
  "url",
  "image",
  "select",
] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: "Short text",
  longtext: "Long text",
  richtext: "Rich text",
  number: "Number",
  currency: "Currency",
  boolean: "Yes / No",
  date: "Date",
  email: "Email",
  phone: "Phone number",
  url: "URL",
  image: "Image",
  select: "Dropdown",
};

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required: boolean;
  options: string[];
}

export type CollectionLayout = "cards" | "list" | "menu" | "people" | "logos" | "gallery";

export type ModuleGroup =
  | "Universal"
  | "Education"
  | "Cafe & Restaurant"
  | "Corporate"
  | "Hospitality"
  | "Travel"
  | "Custom";

export interface ModuleDef {
  id: string;
  name: string;
  singular: string;
  group: ModuleGroup;
  icon: string;
  description: string;
  layout: CollectionLayout;
  fields: FieldDef[];
}

export type EntryStatus = "draft" | "published" | "scheduled";
export type EntryValue = string | number | boolean;

export interface Entry {
  live?:boolean;
  id: string;
  siteId: string;
  moduleId: string;
  status: EntryStatus;
  featured: boolean;
  data: Record<string, EntryValue>;
  updatedAt: string;
}

export interface Theme {
  scale?: Partial<ThemeScale>;
  design?: Partial<Record<DesignPart, PartDesign>>;
  logoUrl?: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  headingFont: string;
  bodyFont: string;
  radius: number;
  buttonStyle: "solid" | "outline" | "pill";
  spacing: "compact" | "comfortable" | "spacious";
}

export interface TemplateKit {
  header: "topbar" | "classic" | "centered" | "minimal";
  heading: "serif" | "bold" | "uppercase" | "display" | "light";
  card: "bordered" | "elevated" | "flat";
  align: "left" | "center";
  footer: "columns" | "centered";
}

export interface TemplateDef {
  id: string;
  name: string;
  category: string;
  description: string;
  highlights: string[];
  industries: string[];
  kit: TemplateKit;
  theme: Theme;
  demoSiteId: string;
  active: boolean;
}

export interface IndustryDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  modules: string[];
  defaultPages: string[];
  templates: string[];
  active: boolean;
}

export type SectionType =
  | "hero"
  | "imageText"
  | "richText"
  | "stats"
  | "features"
  | "collection"
  | "faq"
  | "cta"
  | "contact"
  | "banner";

export type SectionTone = "default" | "muted" | "primary" | "dark";

export interface SectionItem {
  title: string;
  text: string;
}

export interface Section {
  id: string;
  defId: string;
  type: SectionType;
  variant: string;
  tone: SectionTone;
  hidden: boolean;
  props: Record<string, string>;
  items: SectionItem[];
}

export interface SectionDef {
  id: string;
  name: string;
  group: "General" | "Education" | "Cafe" | "Corporate";
  type: SectionType;
  description: string;
  variants: string[];
  /** Module whose published entries this section shows, when it is dynamic. */
  source: string;
  props: Record<string, string>;
  items: SectionItem[];
}

export type PageStatus = "draft" | "published";

export interface Page {
  live?:boolean;
  id: string;
  siteId: string;
  title: string;
  slug: string;
  status: PageStatus;
  seoTitle: string;
  seoDescription: string;
  sections: Section[];
  updatedAt: string;
}

export interface NavItem {
  id: string;
  label: string;
  pageSlug: string;
  visible: boolean;
  children?: NavItem[];
}

export interface FooterColumn {
  id: string;
  title: string;
  links: { id: string; label: string; pageSlug: string }[];
}

export interface FooterConfig {
  bio?: string;
  address?: string;
  phone?: string;
  email?: string;
  hours?: string;
  columns: FooterColumn[];
  note: string;
}

export interface DomainVerification {
  token: string;
  txtName: string;
  status: "unverified" | "verified";
  verifiedAt: string;
}

export type WebsiteStatus = "published" | "draft" | "suspended" | "archived";

export interface Website {
  id: string;
  name: string;
  slug: string;
  industryId: string;
  templateId: string;
  status: WebsiteStatus;
  modules: string[];
  ownerId: string;
  tagline: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  social: { facebook: string; instagram: string; linkedin: string };
  hours: string;
  theme: Theme;
  customDomain: string;
  domainVerification?: DomainVerification;
  nav: NavItem[];
  footer?: FooterConfig;
  createdAt: string;
}

export type UserRole = "Super Admin" | "Website Owner" | "Editor" | "Viewer";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  siteIds: string[];
  status: "Active" | "Invited";
}

export interface Activity {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
}

export interface MediaFile {
  caption?:string;
  id: string;
  siteId: string;
  name: string;
  url: string;
  kind: "image" | "video" | "document";
  folder: string;
  alt: string;
  size: string;
}

export type FormFieldType = "file" | "text" | "email" | "phone" | "longtext" | "select";

export interface FormFieldDef {
  id: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  options: string[];
}

export interface FormDef {
  id: string;
  siteId: string;
  name: string;
  slug: string;
  description: string;
  fields: FormFieldDef[];
  submitLabel: string;
  successMessage: string;
  notifyEmail: string;
  enabled: boolean;
}

export interface Inquiry {
  id: string;
  siteId: string;
  formId: string;
  form: string;
  name: string;
  email: string;
  message: string;
  data: Record<string, string>;
  at: string;
}

export interface PageRevision {
  id: string;
  pageId: string;
  siteId: string;
  at: string;
  note: string;
  snapshot: Page;
}

export interface CmsState {
  hostedOrigin?:string;
  websites: Website[];
  pages: Page[];
  entries: Entry[];
  modules: ModuleDef[];
  industries: IndustryDef[];
  templates: TemplateDef[];
  users: User[];
  activity: Activity[];
  media: MediaFile[];
  inquiries: Inquiry[];
  forms: FormDef[];
  pageRevisions: PageRevision[];
}
