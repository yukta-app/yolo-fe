import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";
import { PageHeader, Panel } from "@/components/dash/Shell";
import { Icon, ICON_NAMES } from "@/components/Icon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { pageHead } from "@/lib/head";
import { MODULE_GROUPS } from "@/lib/cms/modules";
import { mutate, persistModule, slugify, upsertModule, useCms } from "@/lib/cms/store";
import { FIELD_TYPES, FIELD_TYPE_LABELS, type FieldType, type ModuleDef } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/modules")({
  head: () => pageHead("Content modules", "Content types and their fields. Dashboard forms and tables are generated from these."),
  component: Modules,
});

function NewContentType({ onCreated }: { onCreated: (id: string) => void }) {
  const s = useCms();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [singular, setSingular] = useState("");
  const [icon, setIcon] = useState("Box");
  const id = slugify(name);
  const exists = s.modules.some((m) => m.id === id);
  const save = () => {
    const module: ModuleDef = {
      id, name: name.trim(), singular: singular.trim() || name.trim(), group: "Custom", icon, layout: "cards",
      description: "Custom content type.",
      fields: [{ name: "title", label: "Title", type: "text", required: true, options: [] }, { name: "body", label: "Description", type: "longtext", required: false, options: [] }],
    };
    mutate((st) => upsertModule(st, module));
    persistModule(module);
    toast.success(`${module.name} created`, { description: "Add its fields, then enable it on a website." });
    onCreated(id);
    setOpen(false);
    setName("");
    setSingular("");
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus />New content type</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New content type</DialogTitle>
          <DialogDescription>For example Doctor Profiles, Hotel Rooms or Job Vacancies. You choose the fields next.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Field label="Name (plural)" hint={exists ? "A content type with this name already exists." : ""}><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Doctor Profiles" /></Field>
          <Field label="Name of one item"><Input value={singular} onChange={(e) => setSingular(e.target.value)} placeholder="Doctor" /></Field>
          <Field label="Icon">
            <Select value={icon} onValueChange={setIcon}>
              <SelectTrigger aria-label="Icon"><SelectValue /></SelectTrigger>
              <SelectContent>{ICON_NAMES.map((n) => <SelectItem key={n} value={n}><span className="flex items-center gap-2"><Icon name={n} className="size-4" />{n}</span></SelectItem>)}</SelectContent>
            </Select>
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={!id || exists} onClick={save}>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FieldEditor({ module }: { module: ModuleDef }) {
  const [label, setLabel] = useState("");
  const [type, setType] = useState<FieldType>("text");
  const [options, setOptions] = useState("");
  const name = slugify(label).replace(/-/g, "_");
  const duplicate = module.fields.some((f) => f.name === name);
  const save = (fields: ModuleDef["fields"]) => {
    const next = { ...module, fields };
    mutate((st) => upsertModule(st, next));
    persistModule(next);
  };
  const move = (index: number, dir: -1 | 1) => {
    const next = [...module.fields];
    const target = index + dir;
    const item = next[index];
    const swap = next[target];
    if (!item || !swap) return;
    next[index] = swap;
    next[target] = item;
    save(next);
  };
  return (
    <Panel title={`${module.name} — fields`} description={`Each ${module.singular.toLowerCase()} is entered with this form. Changes apply to every website that uses the module.`}>
      <div className="space-y-3 p-4">
        {module.fields.map((f, i) => (
          <div key={f.name} className="grid gap-3 rounded-lg border p-3 md:grid-cols-[1fr_140px_120px_auto_auto_auto] md:items-end">
            <Field label="Label">
              <Input aria-label={`Label for ${f.name}`} value={f.label} onChange={(e) => save(module.fields.map((x) => (x.name === f.name ? { ...x, label: e.target.value } : x)))} />
            </Field>
            <Field label="Type">
              <Select value={f.type} onValueChange={(v) => save(module.fields.map((x) => x.name === f.name ? { ...x, type: (FIELD_TYPES.find((t) => t === v) ?? "text"), options: v === "select" ? x.options : [] } : x))}>
                <SelectTrigger aria-label={`Type for ${f.name}`}><SelectValue /></SelectTrigger>
                <SelectContent>{FIELD_TYPES.map((t) => <SelectItem key={t} value={t}>{FIELD_TYPE_LABELS[t]}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm">
              <span>Required</span>
              <Switch aria-label={`${f.label} required`} checked={f.required} disabled={i === 0} onCheckedChange={(v) => save(module.fields.map((x) => (x.name === f.name ? { ...x, required: v } : x)))} />
            </div>
            <Button variant="outline" size="icon" aria-label={`Move ${f.label} up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></Button>
            <Button variant="outline" size="icon" aria-label={`Move ${f.label} down`} disabled={i === module.fields.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Button>
            <Button variant="ghost" size="icon" disabled={i === 0} aria-label={`Remove ${f.label}`} onClick={() => save(module.fields.filter((x) => x.name !== f.name))}><Trash2 /></Button>
            <p className="text-xs text-muted-foreground md:col-span-6">key: <span className="font-mono">{f.name}</span>{f.type === "select" ? ` · options: ${f.options.join(", ") || "(none)"}` : ""}</p>
            {f.type === "select" ? (
              <Field label="Dropdown options" hint="Separate with commas." className="md:col-span-6">
                <Input value={f.options.join(", ")} onChange={(e) => save(module.fields.map((x) => x.name === f.name ? { ...x, options: e.target.value.split(",").map((o) => o.trim()).filter(Boolean) } : x))} />
              </Field>
            ) : null}
          </div>
        ))}
      </div>
      <div className="grid gap-3 border-t bg-muted/40 p-5 sm:grid-cols-[1fr_180px_auto] sm:items-end">
        <Field label="New field label" hint={duplicate ? "A field with this name already exists." : ""}><Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Qualification" className="bg-card" /></Field>
        <Field label="Type">
          <Select value={type} onValueChange={(v) => setType(FIELD_TYPES.find((t) => t === v) ?? "text")}>
            <SelectTrigger aria-label="Field type" className="bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>{FIELD_TYPES.map((t) => <SelectItem key={t} value={t}>{FIELD_TYPE_LABELS[t]}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Button
          disabled={!name || duplicate}
          onClick={() => {
            save([...module.fields, { name, label: label.trim(), type, required: false, options: type === "select" ? options.split(",").map((o) => o.trim()).filter(Boolean) : [] }]);
            setLabel("");
            setOptions("");
          }}
        >
          <Plus />Add field
        </Button>
        {type === "select" ? (
          <Field label="Dropdown options" hint="Separate with commas." className="sm:col-span-3"><Input value={options} onChange={(e) => setOptions(e.target.value)} placeholder="Option one, Option two" className="bg-card" /></Field>
        ) : null}
      </div>
    </Panel>
  );
}

function Modules() {
  const s = useCms();
  const [selectedId, setSelectedId] = useState("menu");
  const selected = s.modules.find((m) => m.id === selectedId) ?? s.modules[0];
  return (
    <>
      <PageHeader title="Content modules" description="Each module is a content type with its own fields. The owner's forms and tables are generated from the fields you define here." actions={<NewContentType onCreated={setSelectedId} />} />
      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <nav className="max-h-[70vh] space-y-5 overflow-y-auto rounded-xl border bg-card p-3 shadow-soft" aria-label="Modules">
          {MODULE_GROUPS.map((group) => {
            const list = s.modules.filter((m) => m.group === group);
            if (list.length === 0) return null;
            return (
              <div key={group}>
                <p className="px-2 pb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{group}</p>
                {list.map((m) => {
                  const used = s.websites.filter((w) => w.modules.includes(m.id)).length;
                  return (
                    <button key={m.id} type="button" onClick={() => setSelectedId(m.id)} aria-current={m.id === selected?.id}
                      className={cn("grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent", m.id === selected?.id && "bg-accent font-medium")}>
                      <Icon name={m.icon} className="size-4 text-muted-foreground" />
                      <span className="truncate">{m.name}</span>
                      <span className="text-xs text-muted-foreground">{used || ""}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>
        {selected ? <FieldEditor key={selected.id} module={selected} /> : null}
      </div>
    </>
  );
}
