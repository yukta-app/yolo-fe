import { contactForm } from "@/lib/cms/contact-form";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";
import { PageHeader, Panel } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { pageHead } from "@/lib/head";
import { getCmsState, mutate, newId, persistForm, persistFormDelete, slugify, upsertForm } from "@/lib/cms/store";
import type { FormDef, FormFieldType } from "@/lib/cms/types";
import { useSiteData } from "@/lib/cms/useSite";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cms/$siteSlug/forms")({
  head: () => pageHead("Forms", "Build forms used on this website's pages."),
  component: Forms,
});

const FIELD_TYPES: FormFieldType[] = ["text", "email", "phone", "longtext", "select", "file"];

function parseFieldType(value: string): FormFieldType | undefined {
  return FIELD_TYPES.find((type) => type === value);
}

function save(form: FormDef) {
  const existing=getCmsState().forms.some(item=>item.id===form.id);
  mutate((s) => upsertForm(s, form));
  persistForm(form,existing);
}

function Forms() {
  const { siteSlug } = Route.useParams();
  const { site, state } = useSiteData(siteSlug);
  const [selectedId, setSelectedId] = useState<string>("");
  if (!site) return null;
  const forms = state.forms.filter((f) => f.siteId === site.id);
  const selected = forms.find((f) => f.id === selectedId) ?? forms[0];
  const addContact = () => {
    const form = contactForm(site, newId());
    if (forms.some(item => item.slug === form.slug)) {
      form.slug = "contact-" + form.id;
      form.name = "Contact form with phone";
    }
    save(form);
    setSelectedId(form.id);
    toast.success("Contact form created", { description: "Select it in the Contact Form section under Pages." });
  };
  const add = () => {
    const form: FormDef = {
      id: newId(),
      siteId: site.id,
      name: "New form",
      slug: `form-${newId()}`,
      description: "",
      fields: [
        { id: newId(), label: "Name", type: "text", required: true, options: [] },
        { id: newId(), label: "Email", type: "email", required: true, options: [] },
        { id: newId(), label: "Message", type: "longtext", required: true, options: [] },
      ],
      submitLabel: "Send",
      successMessage: "Thanks, we received your message.",
      notifyEmail: site.email,
      enabled: true,
    };
    save(form);
    setSelectedId(form.id);
    toast.success("Form created");
  };
  const remove = () => {
    if (!selected) return;
    mutate((s) => ({ ...s, forms: s.forms.filter((f) => f.id !== selected.id) }));
    persistFormDelete(selected.id);
    setSelectedId("");
    toast.success("Form deleted");
  };
  const move = (index: number, dir: -1 | 1) => {
    if (!selected) return;
    const fields = [...selected.fields];
    const target = index + dir;
    const current = fields[index];
    const swap = fields[target];
    if (!current || !swap) return;
    fields[index] = swap;
    fields[target] = current;
    save({ ...selected, fields });
  };
  return (
    <>
      <PageHeader
        title="Forms"
        description="Build forms, then select one from a Contact Form section in the page builder."
        actions={<><Button variant="outline" onClick={add}><Plus />New form</Button><Button onClick={addContact}><Plus />Contact form</Button></>}
      />
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Panel title="Website forms">
          <div className="space-y-1 p-3">
            {forms.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedId(f.id)}
                className={cn("flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm hover:bg-accent", f.id === selected?.id && "bg-accent font-medium")}
              >
                <span className="truncate">{f.name}</span>
                <span className="text-xs text-muted-foreground">{f.fields.length}</span>
              </button>
            ))}
            {forms.length === 0 ? <p className="p-2 text-sm text-muted-foreground">No forms yet.</p> : null}
          </div>
        </Panel>
        {selected ? (
          <Panel
            title={selected.name}
            description="Honeypot spam protection is applied to every published form automatically."
            actions={<Button variant="ghost" size="sm" onClick={remove}><Trash2 className="size-3.5" />Delete</Button>}
          >
            <div className="space-y-4 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Form name">
                  <Input value={selected.name} onChange={(e) => save({ ...selected, name: e.target.value, slug: slugify(e.target.value) || selected.slug })} />
                </Field>
                <Field label="Slug" hint="Use this in a Contact Form section">
                  <Input value={selected.slug} onChange={(e) => save({ ...selected, slug: slugify(e.target.value) })} />
                </Field>
                <Field label="Description" className="sm:col-span-2">
                  <Input value={selected.description} onChange={(e) => save({ ...selected, description: e.target.value })} />
                </Field>
                <Field label="Button label">
                  <Input value={selected.submitLabel} onChange={(e) => save({ ...selected, submitLabel: e.target.value })} />
                </Field>
                <Field label="Success message">
                  <Input value={selected.successMessage} onChange={(e) => save({ ...selected, successMessage: e.target.value })} />
                </Field>
                <Field label="Notification email" className="sm:col-span-2">
                  <Input value={selected.notifyEmail} onChange={(e) => save({ ...selected, notifyEmail: e.target.value })} />
                </Field>
                <label className="flex items-center justify-between rounded-md border px-3 py-2 text-sm sm:col-span-2">
                  Enabled
                  <Switch checked={selected.enabled} onCheckedChange={(enabled) => save({ ...selected, enabled })} />
                </label>
              </div>
              <div className="space-y-2 border-t pt-4">
                {selected.fields.map((field, i) => (
                  <div key={field.id} draggable onDragStart={event => event.dataTransfer.setData("application/x-yolo-field",field.id)}
                    onDragOver={event => event.preventDefault()} onDrop={event => {
                      event.preventDefault();
                      const fields = [...selected.fields];
                      const from = fields.findIndex(item => item.id === event.dataTransfer.getData("application/x-yolo-field"));
                      if (from < 0 || from === i) return;
                      const [item] = fields.splice(from,1);
                      if (item) { fields.splice(i,0,item); save({...selected,fields}); }
                    }} className="grid gap-2 rounded-lg border p-3 md:grid-cols-[1fr_130px_auto_auto_auto_auto] md:items-end">
                    <Field label="Label">
                      <Input value={field.label} onChange={(e) => save({ ...selected, fields: selected.fields.map((x) => x.id === field.id ? { ...x, label: e.target.value } : x) })} />
                    </Field>
                    <Field label="Type">
                      <Select
                        value={field.type}
                        onValueChange={(value) => {
                          const type = parseFieldType(value);
                          if (!type) return;
                          save({ ...selected, fields: selected.fields.map((x) => x.id === field.id ? { ...x, type } : x) });
                        }}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{FIELD_TYPES.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent>
                      </Select>
                    </Field>
                    <label className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                      Required
                      <Switch checked={field.required} onCheckedChange={(required) => save({ ...selected, fields: selected.fields.map((x) => x.id === field.id ? { ...x, required } : x) })} />
                    </label>
                    <Button variant="outline" size="icon" aria-label="Move field up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></Button>
                    <Button variant="outline" size="icon" aria-label="Move field down" disabled={i === selected.fields.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Button>
                    <Button variant="ghost" size="icon" aria-label="Remove field" onClick={() => save({ ...selected, fields: selected.fields.filter((x) => x.id !== field.id) })}><Trash2 /></Button>
                    {field.type === "select" ? (
                      <Field label="Options" hint="Comma separated" className="md:col-span-6">
                        <Input value={field.options.join(", ")} onChange={(e) => save({ ...selected, fields: selected.fields.map((x) => x.id === field.id ? { ...x, options: e.target.value.split(",").map((o) => o.trim()).filter(Boolean) } : x) })} />
                      </Field>
                    ) : null}
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => save({ ...selected, fields: [...selected.fields, { id: newId(), label: "New field", type: "text", required: false, options: [] }] })}>
                  <Plus className="size-3.5" />Add field
                </Button>
              </div>
              <Field label="Form instructions">
                <Textarea rows={2} value={selected.description} onChange={(e) => save({ ...selected, description: e.target.value })} />
              </Field>
            </div>
          </Panel>
        ) : null}
      </div>
    </>
  );
}
