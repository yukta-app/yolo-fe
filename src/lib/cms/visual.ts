import type { CSSProperties } from "react";
import { FONT_OPTIONS } from "./templates";
import type { NavItem, Section } from "./types";

export type SectionElement =
  | { kind: "section" }
  | { kind: "text"; key: string }
  | { kind: "image" }
  | { kind: "button" }
  | { kind: "card"; index: number }
  | { kind: "item"; index: number; key: "title" | "text" };

export type VisualTarget =
  | { scope: "section"; id: string; element: SectionElement }
  | { scope: "nav" | "entry" | "footer" | "header"; id: string; field?: string };

export function editorId(target: VisualTarget) {
  const root = target.scope + "." + encodeURIComponent(target.id).replaceAll(".", "%2E");
  if (target.scope !== "section") return target.field ? root + "." + encodeURIComponent(target.field).replaceAll(".", "%2E") : root;
  const element = target.element;
  if (element.kind === "text") return root + ".props." + element.key;
  if (element.kind === "item") return root + ".items." + element.index + "." + element.key;
  if (element.kind === "card") return root + ".items." + element.index;
  return root + "." + element.kind;
}

function decodeEditorPart(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
}

export function parseEditorId(value: string | undefined): VisualTarget | null {
  if (!value) return null;
  const [scope, encodedId, field, indexOrKey, itemKey] = value.split(".");
  if (!encodedId) return null;
  const id = decodeEditorPart(encodedId);
  if (!id) return null;
  if (scope === "header" || scope === "nav" || scope === "entry" || scope === "footer") {
    const decodedField = field && decodeEditorPart(field);
    return decodedField ? { scope, id, field: decodedField } : { scope, id };
  }
  if (scope !== "section") return null;
  if (field === "section" || field === "image" || field === "button") return { scope, id, element: { kind: field } };
  if (field === "props" && indexOrKey) return { scope, id, element: { kind: "text", key: indexOrKey } };
  if (field !== "items" || !indexOrKey || !/^\d+$/.test(indexOrKey)) return null;
  const index = Number(indexOrKey);
  const element: SectionElement = itemKey === "title" || itemKey === "text"
    ? { kind: "item", index, key: itemKey }
    : { kind: "card", index };
  return { scope, id, element };
}

export interface StyleField {
  key: keyof CSSProperties;
  label: string;
  unit?: string;
  min?: number;
  max?: number;
  options?: readonly string[];
  color?: boolean;
}

const fontFamily = { key: "fontFamily", label: "Font family", options: ["Heading font", "Body font", "Arial", "Georgia", "Verdana", "Courier New"] } satisfies StyleField;
const fontSize: StyleField = { key: "fontSize", label: "Font size (px)", unit: "px", min: 8, max: 200 };
const fontWeight: StyleField = { key: "fontWeight", label: "Font weight", options: ["300", "400", "500", "600", "700", "800", "900"] };

export const photoTitleElement = { kind: "text", key: "photoTitle" } satisfies SectionElement;

const photoTitleTypography: StyleField[] = [
  { ...fontFamily, label: "Photo title font", options: [...fontFamily.options, ...FONT_OPTIONS] },
  { key: "fontStyle", label: "Photo title type", options: ["normal", "italic"] },
  { ...fontWeight, label: "Photo title weight" },
  { ...fontSize, label: "Photo title size (px)" },
];

const typography: StyleField[] = [
  fontFamily, fontSize, fontWeight,
  { key: "color", label: "Text color", color: true },
  { key: "textAlign", label: "Text alignment", options: ["left", "center", "right", "justify"] },
  { key: "lineHeight", label: "Line height", unit: "", min: 0.8, max: 4 },
  { key: "letterSpacing", label: "Letter spacing (px)", unit: "px", min: -10, max: 30 },
];

const padding: StyleField[] = [
  { key: "paddingBlock", label: "Vertical padding (px)", unit: "px", min: 0, max: 250 },
  { key: "paddingInline", label: "Horizontal padding (px)", unit: "px", min: 0, max: 250 },
];

const background: StyleField = { key: "backgroundColor", label: "Background color", color: true };
const radius: StyleField = { key: "borderRadius", label: "Corner radius (px)", unit: "px", min: 0, max: 250 };
const alignment: StyleField = { key: "textAlign", label: "Content alignment", options: ["left", "center", "right"] };

const fieldsByKind: Record<SectionElement["kind"], StyleField[]> = {
  text: typography,
  item: typography,
  image: [
    { key: "objectFit", label: "Image fit", options: ["cover", "contain", "fill", "none", "scale-down"] },
    { key: "objectPosition", label: "Image position", options: ["center", "top", "bottom", "left", "right", "left top", "right top", "left bottom", "right bottom"] },
    { key: "width", label: "Image width (%)", unit: "%", min: 1, max: 100 },
    { key: "height", label: "Image height (px)", unit: "px", min: 1, max: 1500 },
  ],
  button: [
    ...typography, background, ...padding, radius,
    { key: "minWidth", label: "Minimum width (px)", unit: "px", min: 0, max: 600 },
    { key: "minHeight", label: "Minimum height (px)", unit: "px", min: 0, max: 250 },
  ],
  card: [background, ...padding, radius, alignment],
  section: [
    background, ...padding, alignment,
    { key: "marginBlockEnd", label: "Space below (px)", unit: "px", min: 0, max: 250 },
  ],
};

export function styleFields(element: SectionElement) {
  if (element.kind === "text" && element.key === photoTitleElement.key) return photoTitleTypography;
  return fieldsByKind[element.kind];
}

export function styleProp(element: SectionElement, field: StyleField) {
  const path = editorId({ scope: "section", id: "_", element }).slice("section._.".length);
  return "style." + path + "." + field.key;
}

function cssValue(field: StyleField, value: string) {
  if (!value) return undefined;
  if (field.options?.includes(value)) {
    if (value === "Heading font") return "var(--site-heading-font)";
    if (value === "Body font") return "var(--site-body-font)";
    return value;
  }
  if (field.color && /^#[\da-f]{6}$/i.test(value)) return value;
  if (field.unit !== undefined && /^-?\d+(\.\d+)?$/.test(value)) {
    const number = Number(value);
    if (number >= (field.min ?? 0) && number <= (field.max ?? 0)) return value + field.unit;
  }
  return undefined;
}

export function sectionStyle(section: Section, element: SectionElement): CSSProperties {
  return Object.fromEntries(styleFields(element).flatMap(field => {
    const value = cssValue(field, section.props[styleProp(element, field)] ?? "");
    return value === undefined ? [] : [[field.key, value]];
  }));
}

export function sectionBackground(section: Section): CSSProperties {
  const value = section.props["backgroundImage"];
  if (!value || !/^(https?:\/\/|\/(?!\/))/i.test(value) || Array.from(value).some(character => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)) return {};
  return { backgroundImage: "url(" + JSON.stringify(value) + ")", backgroundSize: "cover", backgroundPosition: "center" };
}

export function findNav(items: NavItem[], id: string): NavItem | undefined {
  for (const item of items) {
    if (item.id === id) return item;
    const child = findNav(item.children ?? [], id);
    if (child) return child;
  }
  return undefined;
}

export function patchNav(items: NavItem[], id: string, patch: Partial<NavItem>): NavItem[] {
  return items.map(item => {
    if (item.id === id) return { ...item, ...patch };
    return item.children?.length ? { ...item, children: patchNav(item.children, id, patch) } : item;
  });
}
