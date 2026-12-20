import { useState } from "react";
import { Field } from "./Field";
import { MediaPicker } from "./MediaPicker";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { VARIANTS, VARIANT_LABELS } from "@/lib/cms/sections";
import type { FormDef, MediaFile, ModuleDef, Page, Section } from "@/lib/cms/types";
import { styleFields, styleProp, type SectionElement, type StyleField } from "@/lib/cms/visual";

const TONES = ["default", "muted", "primary", "dark"] satisfies Section["tone"][];
const SELECT = "w-full rounded-md border bg-card p-2 text-sm";

export interface SectionFieldsProps {
  section: Section;
  pages: Page[];
  media: MediaFile[];
  forms: FormDef[];
  modules: ModuleDef[];
  patch: (update: (section: Section) => Section, group?: string) => void;
  siteId: string;
}

export function textBinding({ section, patch }: Pick<SectionFieldsProps, "section" | "patch">, element: SectionElement) {
  if (element.kind === "item") {
    const { index, key } = element;
    return {
      value: section.items[index]?.[key] ?? "",
      change: (value: string) => patch(current => ({
        ...current, items: current.items.map((item, i) => i === index ? { ...item, [key]: value } : item),
      }), "item." + index + "." + key),
    };
  }
  if (element.kind !== "text" && element.kind !== "button") return undefined;
  const key = element.kind === "button" ? "buttonLabel" : element.key;
  return { value: section.props[key] ?? "", change: propChange(patch, key) };
}

function propChange(patch: SectionFieldsProps["patch"], key: string) {
  return (value: string) => patch(current => ({ ...current, props: { ...current.props, [key]: value } }), key);
}

function StyleInput({ field, value, change }: { field: StyleField; value: string; change: (value: string) => void }) {
  if (field.options) {
    return <select aria-label={field.label} className={SELECT} value={value} onChange={e => change(e.target.value)}>
      <option value="">Use default</option>
      {field.options.map(option => <option key={option}>{option}</option>)}
    </select>;
  }
  if (field.color) {
    return <div className="flex gap-2">
      <Input type="color" aria-label={field.label + " picker"} className="w-12 p-1" value={/^#[\da-f]{6}$/i.test(value) ? value : "#000000"} onChange={e => change(e.target.value)} />
      <Input aria-label={field.label} value={value} placeholder="Use default" onChange={e => change(e.target.value)} />
    </div>;
  }
  return <Input aria-label={field.label} type="number" min={field.min} max={field.max} step="any" placeholder="Use default" value={value} onChange={e => change(e.target.value)} />;
}

function Styles({ section, patch, element }: Pick<SectionFieldsProps, "section" | "patch"> & { element: SectionElement }) {
  return <div className="space-y-3">
    {styleFields(element).map(field => {
      const key = styleProp(element, field);
      return <Field key={key} label={field.label}>
        <StyleInput field={field} value={section.props[key] ?? ""} change={propChange(patch, key)} />
      </Field>;
    })}
  </div>;
}

function ImageFields({ section, patch, siteId, media, property }: SectionFieldsProps & { property: "image" | "backgroundImage" }) {
  const change = propChange(patch, property);
  const value = section.props[property] ?? "";
  const label = property === "image" ? "Image" : "Background image";
  return <Field label={label}>
    <MediaPicker siteId={siteId} media={media} value={value} label={label.toLowerCase()} onChange={change} />
    <Input className="mt-2" aria-label={label + " URL"} placeholder="Image URL" value={value} onChange={e => change(e.target.value)} />
  </Field>;
}

function ActionFields({ section, pages, patch }: SectionFieldsProps) {
  const destination = section.props["buttonHref"] ?? "contact";
  const change = propChange(patch, "buttonHref");
  const [action, setAction] = useState(/^https?:\/\//i.test(destination) ? "external" : "page");
  return <>
    <Field label="Button action">
      <select aria-label="Button action" className={SELECT} value={action} onChange={e => setAction(e.target.value)}>
        <option value="page">Open a page</option>
        <option value="external">Open an external URL</option>
      </select>
    </Field>
    {action === "page" ? <Field label="Destination page">
      <select aria-label="Destination page" className={SELECT} value={destination} onChange={e => change(e.target.value)}>
        {pages.some(page => page.slug === destination) ? null : <option value={destination}>Choose a page</option>}
        {pages.map(page => <option key={page.id} value={page.slug}>{page.title}</option>)}
      </select>
    </Field> : <Field label="Destination URL" hint="Use a full HTTPS URL.">
      <Input aria-label="Destination URL" value={destination} onChange={e => change(e.target.value)} />
    </Field>}
  </>;
}

function ElementText({ field, element }: { field: NonNullable<ReturnType<typeof textBinding>>; element: SectionElement }) {
  const long = element.kind === "text" && element.key === "body";
  const label = element.kind === "button" ? "Button label" : "Text";
  return <Field label={label}>{long
    ? <Textarea aria-label={label} value={field.value} onChange={e => field.change(e.target.value)} />
    : <Input aria-label={label} value={field.value} onChange={e => field.change(e.target.value)} />}
  </Field>;
}

export function SectionElementFields(props: SectionFieldsProps & { element: SectionElement }) {
  const { section, patch, element } = props;
  const binding = textBinding(props, element);
  return <div className="space-y-3">
    {binding ? <ElementText field={binding} element={element} /> : null}
    {element.kind === "button" ? <ActionFields key={section.id} {...props} /> : null}
    {element.kind === "image" ? <>
      <ImageFields {...props} property="image" />
      <Field label="Alternative text">
        <Input aria-label="Alternative text" value={section.props["imageAlt"] ?? ""} onChange={e => propChange(patch, "imageAlt")(e.target.value)} />
      </Field>
    </> : null}
    {element.kind === "card" ? <ItemFields {...props} index={element.index} /> : null}
    <Styles section={section} patch={patch} element={element} />
  </div>;
}

function ItemFields(props: SectionFieldsProps & { index: number }) {
  const { section, index } = props;
  if (!section.items[index]) return null;
  return <div className="space-y-2">
    {(["title", "text"] satisfies ("title" | "text")[]).map(key => {
      const field = textBinding(props, { kind: "item", key, index });
      return field ? <Input key={key} aria-label={key === "title" ? "Item title" : "Item text"} value={field.value} onChange={e => field.change(e.target.value)} /> : null;
    })}
  </div>;
}

export function SectionFields(props: SectionFieldsProps) {
  const { section, patch, forms, modules, pages } = props;
  const image = section.type === "hero" || section.type === "imageText";
  const fields = Object.keys(section.props).filter(key =>
    !key.startsWith("style.") && !["formId", "formSlug", "image", "imageAlt", "backgroundImage", "source"].includes(key),
  );
  return <div className="space-y-3">
    <Field label="Layout">
      <select aria-label="Layout" className={SELECT} value={section.variant} onChange={e => {
        const variant = e.target.value;
        patch(current => ({ ...current, variant }));
      }}>
        {VARIANTS[section.type].map(value => <option key={value} value={value}>{VARIANT_LABELS[value] ?? value}</option>)}
      </select>
    </Field>
    <Field label="Tone">
      <select aria-label="Tone" value={section.tone} className={SELECT} onChange={e => {
        const tone = TONES.find(option => option === e.target.value);
        if (tone) patch(current => ({ ...current, tone }));
      }}>
        {TONES.map(tone => <option key={tone}>{tone}</option>)}
      </select>
    </Field>
    <label className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
      Hidden <Switch checked={section.hidden} onCheckedChange={hidden => patch(current => ({ ...current, hidden }))} />
    </label>
    <details className="space-y-3 rounded-md border p-2">
      <summary className="cursor-pointer text-sm font-medium">Background and spacing</summary>
      <ImageFields {...props} property="backgroundImage" />
      <Styles section={section} patch={patch} element={{ kind: "section" }} />
    </details>
    {fields.map(key => <Field key={key} label={key === "buttonHref" ? "Destination page or HTTPS URL" : key}>
      <Input aria-label={key} list={key === "buttonHref" ? "page-links" : undefined} value={section.props[key] ?? ""} onChange={e => propChange(patch, key)(e.target.value)} />
    </Field>)}
    <datalist id="page-links">{pages.map(page => <option key={page.id} value={page.slug}>{page.title}</option>)}</datalist>
    {section.type === "contact" ? <Field label="Form">
      <select aria-label="Form" className={SELECT} value={section.props["formId"] ?? forms.find(form => form.slug === section.props["formSlug"])?.id ?? ""} onChange={e => propChange(patch, "formId")(e.target.value)}>
        <option value="">Default contact form</option>
        {forms.filter(form => form.enabled).map(form => <option key={form.id} value={form.id}>{form.name}</option>)}
      </select>
    </Field> : null}
    {section.type === "collection" ? <Field label="Content source">
      <select aria-label="Content source" className={SELECT} value={section.props["source"] ?? ""} onChange={e => propChange(patch, "source")(e.target.value)}>
        <option value="">Choose module</option>
        {modules.map(module => <option key={module.id} value={module.id}>{module.name}</option>)}
      </select>
    </Field> : null}
    {image ? <details className="space-y-3 rounded-md border p-2">
      <summary className="cursor-pointer text-sm font-medium">Image</summary>
      <SectionElementFields {...props} element={{ kind: "image" }} />
    </details> : null}
    {section.items.map((_, index) => <Field key={index} label={"Item " + (index + 1)}><ItemFields {...props} index={index} /></Field>)}
    <details className="space-y-3 rounded-md border p-2">
      <summary className="cursor-pointer text-sm font-medium">Element styles</summary>
      {fields.filter(key => ["title", "subtitle", "eyebrow", "body"].includes(key)).map(key => <details key={key} className="space-y-2 rounded-md border p-2">
        <summary className="cursor-pointer text-sm capitalize">{key}</summary>
        <Styles section={section} patch={patch} element={{ kind: "text", key }} />
      </details>)}
      {section.props["buttonLabel"] !== undefined ? <details className="space-y-2 rounded-md border p-2">
        <summary className="cursor-pointer text-sm">Button</summary>
        <Styles section={section} patch={patch} element={{ kind: "button" }} />
      </details> : null}
      {section.items.map((_, index) => <details key={index} className="space-y-2 rounded-md border p-2">
        <summary className="cursor-pointer text-sm">Item {index + 1}</summary>
        <p className="text-sm font-medium">Card</p>
        <Styles section={section} patch={patch} element={{ kind: "card", index }} />
        <p className="text-sm font-medium">Title</p>
        <Styles section={section} patch={patch} element={{ kind: "item", index, key: "title" }} />
        <p className="text-sm font-medium">Text</p>
        <Styles section={section} patch={patch} element={{ kind: "item", index, key: "text" }} />
      </details>)}
    </details>
  </div>;
}
