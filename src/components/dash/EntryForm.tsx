import { useRef, useState } from "react";

import { Field } from "@/components/dash/Field";
import { MediaPicker } from "@/components/dash/MediaPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Entry, EntryStatus, EntryValue, FieldDef, MediaFile, ModuleDef } from "@/lib/cms/types";

const INPUT_TYPE: Partial<Record<FieldDef["type"], string>> = { email: "email", phone: "tel", url: "url", date: "date", number: "number", currency: "number" };

/** Problems that stop an entry from being saved, keyed by field name. */
export function validateEntry(module: ModuleDef, data: Record<string, EntryValue>): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const f of module.fields) {
    const v = data[f.name];
    const empty = v === undefined || v === "";
    if (f.required && empty && f.type !== "boolean") errors[f.name] = `${f.label} is required.`;
    else if (f.type === "email" && typeof v === "string" && v && !/^\S+@\S+\.\S+$/.test(v)) errors[f.name] = "Enter a valid email address.";
    else if ((f.type === "number" || f.type === "currency") && typeof v === "number" && v < 0) errors[f.name] = "Enter zero or more.";
  }
  return errors;
}

function FieldInput({ siteId,field, value, media, onChange }: { siteId:string;field: FieldDef; value: EntryValue | undefined; media: MediaFile[]; onChange: (v: EntryValue) => void }) {
  const text = typeof value === "string" ? value : value === undefined ? "" : String(value);
  if (field.type === "boolean") return <Switch checked={value === true} onCheckedChange={onChange} aria-label={field.label} />;
  if (field.type === "longtext" || field.type === "richtext") return <Textarea rows={field.type === "richtext" ? 7 : 3} value={text} onChange={(e) => onChange(e.target.value)} />;
  if (field.type === "image") return <MediaPicker siteId={siteId} value={text} media={media} onChange={onChange} label={field.label} />;
  if (field.type === "select") {
    return (
      <Select value={text} onValueChange={onChange}>
        <SelectTrigger aria-label={field.label}><SelectValue placeholder="Choose" /></SelectTrigger>
        <SelectContent>{field.options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
    );
  }
  const numeric = field.type === "number" || field.type === "currency";
  return (
    <Input
      type={INPUT_TYPE[field.type] ?? "text"}
      min={numeric ? 0 : undefined}
      value={text}
      onChange={(e) => onChange(numeric ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
    />
  );
}

/** A form generated from the module's field definitions. */
export function EntryForm({ module, entry, media, onSave, onClose, initialField, onPreview }: {
  module: ModuleDef;
  entry: Entry;
  media: MediaFile[];
  onSave: (entry: Entry) => void | Promise<void>;
  onClose: () => void;
  initialField?: string | undefined;
  onPreview?: (data: Entry["data"]) => void;
}) {
  const [data, setData] = useState(entry.data);
  const initial = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<EntryStatus>(entry.status==="published"?"draft":entry.status);
  const [featured, setFeatured] = useState(entry.featured);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const isNew = Object.keys(entry.data).length === 0;
  const save = async () => {
    if (saving) return;
    const found = validateEntry(module, data);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    try {
      await onSave({ ...entry, data, status, featured });
    } finally {
      setSaving(false);
    }
  };
  return (
    <Sheet open onOpenChange={(o) => { if (!o && !saving) onClose(); }}>
      <SheetContent onOpenAutoFocus={event => {
        const field = initial.current?.querySelector<HTMLElement>("input, textarea, button");
        if (field) {
          event.preventDefault();
          field.focus();
        }
      }} className="flex w-full flex-col gap-0 p-0 sm:max-w-xl">
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle>{isNew ? `New ${module.singular.toLowerCase()}` : `Edit ${module.singular.toLowerCase()}`}</SheetTitle>
          <SheetDescription>{module.name}</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {module.fields.map((f) => (
            <div key={f.name} ref={f.name === initialField ? initial : undefined}><Field label={f.required ? `${f.label} *` : f.label} hint={errors[f.name] ?? ""}>
              <FieldInput siteId={entry.siteId} field={f} value={data[f.name]} media={media} onChange={value => {
                const next = { ...data, [f.name]: value };
                setData(next);
                onPreview?.(next);
              }} />
            </Field></div>
          ))}
          <div className="grid gap-4 rounded-lg border bg-muted/40 p-4 sm:grid-cols-2">
            <Field label="Status">
              <Select value={status} onValueChange={(v) => setStatus(v === "published" || v === "scheduled" ? v : "draft")}>
                <SelectTrigger aria-label="Status" className="bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <label className="flex items-center justify-between gap-3 self-end rounded-md border bg-card px-3 py-2 text-sm font-medium">
              Featured
              <Switch checked={featured} onCheckedChange={setFeatured} />
            </label>
          </div>
        </div>
        <SheetFooter className="flex-row justify-end gap-2 border-t px-6 py-4">
          <Button variant="outline" disabled={saving} onClick={onClose}>Cancel</Button>
          <Button disabled={saving} onClick={save}>{status==="published"?"Publish":"Save "+status}</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
