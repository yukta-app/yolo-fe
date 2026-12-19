import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";
import { PageHeader } from "@/components/dash/Shell";
import { Icon, ICON_NAMES } from "@/components/Icon";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { pageHead } from "@/lib/head";
import { mutate, persistIndustry, persistIndustryPatch, slugify, useCms } from "@/lib/cms/store";
import type { CmsState } from "@/lib/cms/types";

export const Route = createFileRoute("/admin/industries")({
  head: () => pageHead("Industries", "Define the kinds of organizations the platform serves and what each one starts with."),
  component: Industries,
});

function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

function NewIndustry({ state }: { state: CmsState }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("Store");
  const [modules, setModules] = useState<string[]>([]);
  const [templates, setTemplates] = useState<string[]>(["minimal-business"]);
  const id = slugify(name);
  const exists = state.industries.some((i) => i.id === id);
  const save = () => {
    const industry = { id, name: name.trim(), description, icon, modules, defaultPages: ["Home", "About", "Contact"], templates, active: true };
    mutate((s) => ({ ...s, industries: [...s.industries, industry] }));
    persistIndustry(industry);
    toast.success(`${name.trim()} added`, { description: "It is now available when creating a website." });
    setOpen(false);
    setName("");
    setDescription("");
    setModules([]);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus />New industry</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>New industry</DialogTitle>
          <DialogDescription>An industry is a starting recipe: recommended modules, default pages and matching templates.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" hint={exists ? "An industry with this name already exists." : ""}><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Fitness Studio" /></Field>
          <Field label="Icon">
            <Select value={icon} onValueChange={setIcon}>
              <SelectTrigger aria-label="Icon"><SelectValue /></SelectTrigger>
              <SelectContent>{ICON_NAMES.map((n) => <SelectItem key={n} value={n}><span className="flex items-center gap-2"><Icon name={n} className="size-4" />{n}</span></SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Description" className="sm:col-span-2"><Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">Recommended modules</p>
          <div className="grid max-h-44 grid-cols-2 gap-x-4 gap-y-2 overflow-y-auto rounded-lg border p-3 sm:grid-cols-3">
            {state.modules.map((m) => (
              <label key={m.id} className="flex items-center gap-2 text-sm"><Checkbox checked={modules.includes(m.id)} onCheckedChange={() => setModules((l) => toggle(l, m.id))} />{m.name}</label>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">Compatible templates</p>
          <div className="grid grid-cols-2 gap-2 rounded-lg border p-3">
            {state.templates.map((t) => (
              <label key={t.id} className="flex items-center gap-2 text-sm"><Checkbox checked={templates.includes(t.id)} onCheckedChange={() => setTemplates((l) => toggle(l, t.id))} />{t.name}</label>
            ))}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={!id || exists || templates.length === 0} onClick={save}>Add industry</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Industries() {
  const s = useCms();
  return (
    <>
      <PageHeader title="Industries" description="Adding an industry needs no new application: it only bundles modules, pages and templates that already exist." actions={<NewIndustry state={s} />} />
      <div className="grid gap-5 md:grid-cols-2">
        {s.industries.map((i) => {
          const sites = s.websites.filter((w) => w.industryId === i.id).length;
          return (
            <article key={i.id} className="rounded-xl border bg-card p-5 shadow-soft">
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4">
                <span className="flex size-11 items-center justify-center rounded-lg bg-brand-soft text-brand"><Icon name={i.icon} className="size-5" /></span>
                <div className="min-w-0">
                  <h2 className="font-semibold">{i.name}</h2>
                  <p className="text-sm text-muted-foreground">{i.description}</p>
                </div>
                <Switch
                  aria-label={`${i.name} active`}
                  checked={i.active}
                  onCheckedChange={(v) => { mutate((st) => ({ ...st, industries: st.industries.map((x) => (x.id === i.id ? { ...x, active: v } : x)) })); persistIndustryPatch(i.id, { active: v }); }}
                />
              </div>
              <dl className="mt-5 space-y-3 text-sm">
                <div>
                  <dt className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">Recommended modules</dt>
                  <dd className="flex flex-wrap gap-1.5">{i.modules.map((m) => <span key={m} className="rounded-full bg-muted px-2.5 py-0.5 text-xs">{s.modules.find((x) => x.id === m)?.name ?? m}</span>)}</dd>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Default pages</dt>
                    <dd className="text-muted-foreground">{i.defaultPages.join(", ")}</dd>
                  </div>
                  <div>
                    <dt className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Templates</dt>
                    <dd className="text-muted-foreground">{i.templates.map((t) => s.templates.find((x) => x.id === t)?.name ?? t).join(", ")}</dd>
                  </div>
                </div>
              </dl>
              <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">{sites} {sites === 1 ? "website" : "websites"} · {i.active ? "Offered when creating a website" : "Hidden from the creation steps"}</p>
            </article>
          );
        })}
      </div>
    </>
  );
}
