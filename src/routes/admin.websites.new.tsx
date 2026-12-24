import { contactForm } from "@/lib/cms/contact-form";
import { WebsitePhoto } from "@/components/dash/WebsitePhoto";
import { applyPhotos, provisionWebsite, provisionWithPhotos } from "@/lib/cms/provision";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Eye, Rocket } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { buildStarterEntries, starterFor } from "@/lib/cms/starter-content";
import { demoMode } from "@/lib/auth";
import { Field } from "@/components/dash/Field";
import { ModuleToggles, RecommendedPages } from "@/components/dash/ModuleToggles";
import { ThemeEditor } from "@/components/dash/ThemeEditor";
import { TemplatePreviewDialog } from "@/components/dash/TemplatePreviewDialog";
import { TemplateThumb } from "@/components/dash/TemplateThumb";
import { Icon } from "@/components/Icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { pageHead } from "@/lib/head";
import { buildDefaultPages, logActivity, mutate, navFromPages, newId, slugify, useCms } from "@/lib/cms/store";
import type { MediaFile, Theme, User, Website } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/websites/new")({
  head: () => pageHead("New website", "Create a website in seven steps: industry, template, details, modules, branding, owner and address."),
  component: Wizard,
});

const STEPS = ["Industry", "Template", "Information", "Modules", "Branding", "Owner", "Publish"];

interface Draft {
  industryId: string;
  templateId: string;
  name: string;
  tagline: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  facebook: string;
  instagram: string;
  modules: string[];
  theme: Theme | null;
  ownerMode: "existing" | "invite";
  ownerId: string;
  inviteName: string;
  inviteEmail: string;
  slug: string;
  slugTouched: boolean;
  customDomain: string;
  status: "draft" | "published";
}

const EMPTY: Draft = {
  industryId: "", templateId: "", name: "", tagline: "", description: "", address: "", phone: "", email: "", facebook: "", instagram: "",
  modules: [], theme: null, ownerMode: "existing", ownerId: "", inviteName: "", inviteEmail: "", slug: "", slugTouched: false, customDomain: "", status: "draft",
};

function Wizard() {
  const s = useCms();
  const navigate = useNavigate();
  const [logo, setLogo] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [sitePages, setSitePages] = useState({ about: true, contact: true });
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>(EMPTY);
  const [previewing, setPreviewing] = useState<string>("");
  const set = (p: Partial<Draft>) => setD((prev) => ({ ...prev, ...p }));

  const industry = s.industries.find((i) => i.id === d.industryId);
  const template = s.templates.find((t) => t.id === d.templateId);
  const theme = d.theme ?? template?.theme ?? null;
  const availableTemplates = s.templates
    .filter(item => item.active && (industry?.templates.includes(item.id) ?? true))
    .toSorted((a, b) => (starterFor(b.id) ? 1 : 0) - (starterFor(a.id) ? 1 : 0));
  const slugTaken = s.websites.some((w) => w.slug === d.slug);
  const owners = s.users.filter((u) => u.role === "Website Owner");

  const problem = [
    d.industryId ? "" : "Choose an industry to continue.",
    d.templateId ? "" : "Choose a template to continue.",
    d.name.trim() ? "" : "Enter the website name to continue.",
    "",
    "",
    d.ownerMode === "existing" ? (d.ownerId ? "" : "Choose an owner, or invite a new one.") : d.inviteName.trim() && d.inviteEmail.includes("@") ? "" : "Enter the new owner's name and email.",
    !d.slug ? "Enter a website address." : slugTaken ? "That address is already used by another website." : "",
  ][step] ?? "";

  const [saving,setSaving] = useState(false);
  const create = async () => {
    if (!template || !theme) return;
    const id = `site-${newId()}`;
    const today = new Date().toISOString().slice(0, 10);
    const ownerId = d.ownerMode === "invite" ? `u-${newId()}` : d.ownerId;
    const starter = starterFor(template.id);
    const site: Website = {
      id, name: d.name.trim(), slug: d.slug, industryId: d.industryId, templateId: d.templateId, status: d.status, modules: d.modules, ownerId,
      tagline: d.tagline, description: d.description || starter?.story || "", address: d.address, phone: d.phone, email: d.email,
      social: { facebook: d.facebook, instagram: d.instagram, linkedin: "" }, hours: starter?.hours ?? "", theme, customDomain: d.customDomain, nav: [], createdAt: today,
    };
    const pages = buildDefaultPages(site, s.modules, today, sitePages);
    const contact = pages.find(page => page.slug === "contact")?.sections.find(section => section.type === "contact");
    const form = contact ? contactForm(site, newId()) : undefined;
    if (contact && form) contact.props["formId"] = form.id;
    const entries = buildStarterEntries(site, s.modules, today);
    site.nav = navFromPages(pages);
    const invited: User = { id: ownerId, name: d.inviteName.trim(), email: d.inviteEmail.trim(), role: "Website Owner", siteIds: [id], status: "Invited" };
    const input = { site, pages, entries, ...(form ? { contactFormId: form.id } : {}),
      ...(d.ownerMode === "invite" ? { invitation: { name: invited.name, email: invited.email } } : {}),
    };
    let photos: MediaFile[] = [];
    setSaving(true);
    try {
      if (demoMode) {
        applyPhotos(site, pages, logo ? URL.createObjectURL(logo) : undefined, cover ? URL.createObjectURL(cover) : undefined);
      } else if (logo || cover) {
        photos = await provisionWithPhotos(input, logo, cover);
        applyPhotos(site, pages, photos.find(item => item.folder === "Logo")?.url, photos.find(item => item.folder === "Cover")?.url);
      } else {
        await provisionWebsite({ data: input });
      }
    } catch (error) {
      if (error instanceof Error && /^API (502|503):/.test(error.message)) {
        toast.error("Photo upload failed. Check the Cloudinary settings on the API server and try again.");
      } else {
        toast.error("Website creation failed. Check the owner, address and selected images.");
      }
      return;
    } finally {
      setSaving(false);
    }
    mutate((st) => {
      const users = d.ownerMode === "invite"
        ? [...st.users, invited]
        : st.users.map((u) => (u.id === ownerId ? { ...u, siteIds: [...u.siteIds, id] } : u));
      return logActivity({ ...st, forms: form ? [...st.forms, form] : st.forms, media: [...photos, ...st.media], websites: [site, ...st.websites], pages: [...st.pages, ...pages], entries: [...st.entries, ...entries], users }, { actor: "Platform Admin", action: "created the website", target: site.name, at: `${today} now` }, `a-${id}`);
    });
    toast.success(`${site.name} created`, { description: d.status === "published" ? "It is live at its test address." : "Saved as a draft." });
    if (starter) {
      await navigate({ to: "/cms/$siteSlug/pages", params: { siteSlug: site.slug } });
    } else {
      await navigate({ to: "/admin/websites/$siteId", params: { siteId: id } });
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/admin/websites" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Websites</Link>
      <h1 className="font-display text-4xl">Create a website</h1>

      <ol className="mt-6 flex gap-1.5 overflow-x-auto pb-1">
        {STEPS.map((label, i) => (
          <li key={label} className="min-w-24 flex-1">
            <button type="button" disabled={saving || i > step} onClick={() => setStep(i)} className="w-full text-left disabled:cursor-not-allowed" aria-current={i === step ? "step" : undefined}>
              <span className={cn("block h-1 rounded-full", i < step ? "bg-foreground" : i === step ? "bg-brand" : "bg-border")} />
              <span className={cn("mt-2 flex items-center gap-1.5 text-xs font-medium", i === step ? "text-foreground" : "text-muted-foreground")}>
                {i < step ? <Check className="size-3.5" /> : <span>{i + 1}.</span>}{label}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-8 min-h-96">
        {step === 0 ? (
          <>
            <h2 className="text-lg font-semibold">What kind of organization is this for?</h2>
            <p className="mb-5 text-sm text-muted-foreground">The industry suggests content modules, starter pages and matching templates.</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {s.industries.filter((i) => i.active).map((i) => (
                <button
                  key={i.id}
                  type="button"
                  aria-pressed={d.industryId === i.id}
                  onClick={() => set({ industryId: i.id, modules: i.modules, templateId: i.templates.includes(d.templateId) ? d.templateId : "", theme: null })}
                  className={cn("rounded-xl border bg-card p-5 text-left transition hover:border-foreground/30", d.industryId === i.id && "border-brand ring-2 ring-brand/30")}
                >
                  <span className="flex size-10 items-center justify-center rounded-lg bg-brand-soft text-brand"><Icon name={i.icon} className="size-5" /></span>
                  <span className="mt-3 block font-semibold">{i.name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{i.description}</span>
                </button>
              ))}
            </div>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <h2 className="text-lg font-semibold">Choose a template</h2>
            <p className="mb-5 text-sm text-muted-foreground">Templates that suit {industry?.name}. The template can be changed later without losing content.</p>
            <div className="grid gap-5 md:grid-cols-2">
              {availableTemplates.map((t) => (
                <article key={t.id} className={cn("overflow-hidden rounded-xl border bg-card shadow-soft", d.templateId === t.id && "border-brand ring-2 ring-brand/30")}>
                  <TemplateThumb state={s} template={t} />
                  <div className="p-4">
                    <h3 className="font-semibold">{t.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {t.highlights.map((h) => <li key={h} className="rounded-full bg-muted px-2.5 py-0.5 text-xs">{h}</li>)}
                    </ul>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <Button variant="outline" onClick={() => setPreviewing(t.id)}><Eye />Live preview</Button>
                      <Button variant={d.templateId === t.id ? "secondary" : "default"} onClick={() => set({ templateId: t.id, theme: null })}>
                        {d.templateId === t.id ? <><Check />Selected</> : "Select"}
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <TemplatePreviewDialog state={s} template={s.templates.find((t) => t.id === previewing)} onClose={() => setPreviewing("")} />
          </>
        ) : null}

        {step === 2 ? (
          <>
            <h2 className="mb-5 text-lg font-semibold">Website information</h2>
            <div className="grid gap-5 rounded-xl border bg-card p-5 md:grid-cols-2">
              <div className="space-y-3 border-b pb-5 md:col-span-2">
                <div className="grid gap-5 sm:grid-cols-[1fr_1.6fr]">
                  <WebsitePhoto label="Header logo" file={logo} change={setLogo} logo/>
                  <WebsitePhoto label="Homepage cover" file={cover} change={setCover}/>
                </div>
                <p className="text-xs text-muted-foreground">Optional · JPEG, PNG or WebP · Up to 10 MB each. {demoMode ? "Demo photos stay in this browser session." : "Photos upload when you create the website."}</p>
              </div>
              <Field label="Organization / website name">
                <Input value={d.name} placeholder="Sunrise Academy" onChange={(e) => set({ name: e.target.value, ...(d.slugTouched ? {} : { slug: slugify(e.target.value).replace(/-/g, "") }) })} />
              </Field>
              <Field label="Tagline"><Input value={d.tagline} placeholder="A short line shown under the name" onChange={(e) => set({ tagline: e.target.value })} /></Field>
              <Field label="Description" className="md:col-span-2"><Textarea rows={3} value={d.description} onChange={(e) => set({ description: e.target.value })} /></Field>
              <Field label="Address"><Input value={d.address} onChange={(e) => set({ address: e.target.value })} /></Field>
              <Field label="Phone number"><Input value={d.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
              <Field label="Email"><Input type="email" value={d.email} onChange={(e) => set({ email: e.target.value })} /></Field>
              <Field label="Facebook link"><Input value={d.facebook} placeholder="https://facebook.com/…" onChange={(e) => set({ facebook: e.target.value })} /></Field>
              <Field label="Instagram link"><Input value={d.instagram} placeholder="https://instagram.com/…" onChange={(e) => set({ instagram: e.target.value })} /></Field>
              <p className="self-end text-xs text-muted-foreground">Logo and favicon upload will be added together with file storage.</p>
            </div>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <h2 className="text-lg font-semibold">Content modules</h2>
            <p className="mb-5 text-sm text-muted-foreground">About and Contact are recommended for every website. Edit them in Pages after creation. We’ve also selected modules for {industry?.name}.</p>
            <ModuleToggles universalPages={<RecommendedPages pages={sitePages} onChange={setSitePages}/>} modules={s.modules} enabled={d.modules} recommended={industry?.modules ?? []} onToggle={(id, on) => set({ modules: on ? [...d.modules, id] : d.modules.filter((m) => m !== id) })} />
          </>
        ) : null}

        {step === 4 && theme && template ? (
          <>
            <h2 className="text-lg font-semibold">Branding</h2>
            <p className="mb-5 text-sm text-muted-foreground">Starts from {template.name}'s defaults. The owner can adjust this later.</p>
            <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
              <div className="rounded-xl border bg-card p-5"><ThemeEditor theme={theme} onChange={(t) => set({ theme: t })} /></div>
              <div className="overflow-hidden rounded-xl border shadow-soft">
                <TemplateThumb state={s} template={{ ...template, theme }} />
              </div>
            </div>
          </>
        ) : null}

        {step === 5 ? (
          <>
            <h2 className="mb-5 text-lg font-semibold">Who will manage this website?</h2>
            <RadioGroup value={d.ownerMode} onValueChange={(v) => set({ ownerMode: v === "invite" ? "invite" : "existing" })} className="grid gap-4 md:grid-cols-2">
              <div className={cn("rounded-xl border bg-card p-5", d.ownerMode === "existing" && "border-brand")}>
                <label className="flex items-center gap-2.5 font-medium"><RadioGroupItem value="existing" />Assign an existing user</label>
                <Select value={d.ownerId} onValueChange={(v) => set({ ownerId: v, ownerMode: "existing" })}>
                  <SelectTrigger aria-label="Existing user" className="mt-4"><SelectValue placeholder="Choose a user" /></SelectTrigger>
                  <SelectContent>{owners.map((u) => <SelectItem key={u.id} value={u.id}>{u.name} · {u.email}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className={cn("rounded-xl border bg-card p-5", d.ownerMode === "invite" && "border-brand")}>
                <label className="flex items-center gap-2.5 font-medium"><RadioGroupItem value="invite" />Invite a new owner</label>
                <div className="mt-4 grid gap-3">
                  <Input aria-label="New owner name" placeholder="Full name" value={d.inviteName} onFocus={() => set({ ownerMode: "invite" })} onChange={(e) => set({ inviteName: e.target.value })} />
                  <Input aria-label="New owner email" type="email" placeholder="Email address" value={d.inviteEmail} onFocus={() => set({ ownerMode: "invite" })} onChange={(e) => set({ inviteEmail: e.target.value })} />
                  <p className="text-xs text-muted-foreground">Invitation emails are not sent yet. The owner is added as "Invited".</p>
                </div>
              </div>
            </RadioGroup>
          </>
        ) : null}

        {step === 6 ? (
          <>
            <h2 className="mb-5 text-lg font-semibold">Address and publishing</h2>
            <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
              <div className="space-y-5 rounded-xl border bg-card p-5">
                <Field label="Website slug" hint={`Test address: /sites/${d.slug || "your-site"} · Subdomain: ${d.slug || "your-site"}.yolo.example`}>
                  <Input value={d.slug} onChange={(e) => set({ slug: slugify(e.target.value), slugTouched: true })} />
                </Field>
                <Field label="Custom domain (optional)" hint="It stays unverified until DNS records are added and checked.">
                  <Input placeholder="www.example.com" value={d.customDomain} onChange={(e) => set({ customDomain: e.target.value.trim().toLowerCase() })} />
                </Field>
                <RadioGroup value={d.status} onValueChange={(v) => set({ status: v === "published" ? "published" : "draft" })} className="grid gap-3 sm:grid-cols-2">
                  <div className={cn("flex cursor-pointer items-start gap-2.5 rounded-lg border p-3.5", d.status === "draft" && "border-brand")}>
                    <RadioGroupItem aria-label="Save as draft" value="draft" className="mt-0.5" />
                    <span><span className="block text-sm font-medium">Save as draft</span><span className="block text-xs text-muted-foreground">Only visible in previews.</span></span>
                  </div>
                  <div className={cn("flex cursor-pointer items-start gap-2.5 rounded-lg border p-3.5", d.status === "published" && "border-brand")}>
                    <RadioGroupItem aria-label="Publish now" value="published" className="mt-0.5" />
                    <span><span className="block text-sm font-medium">Publish now</span><span className="block text-xs text-muted-foreground">Visitors can open it straight away.</span></span>
                  </div>
                </RadioGroup>
              </div>
              <dl className="space-y-3 rounded-xl border bg-card p-5 text-sm">
                {[
                  ["Website", d.name],
                  ["Photos", [logo ? "Logo" : "", cover ? "Cover" : ""].filter(Boolean).join(" & ") || "Template defaults"],
                  ["Industry", industry?.name ?? ""],
                  ["Template", template?.name ?? ""],
                  ["Recommended pages", [sitePages.about ? "About" : "", sitePages.contact ? "Contact" : ""].filter(Boolean).join(", ") || "None"],
                  ["Modules", `${d.modules.length} enabled`],
                  ["Owner", d.ownerMode === "invite" ? `${d.inviteName} (invited)` : owners.find((u) => u.id === d.ownerId)?.name ?? ""],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b pb-3 last:border-0 last:pb-0">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </>
        ) : null}
      </div>

      <div className="sticky bottom-0 mt-8 flex items-center justify-between gap-4 border-t bg-background/90 py-4 backdrop-blur">
        <Button variant="outline" disabled={saving || step === 0} onClick={() => setStep((v) => v - 1)}><ArrowLeft />Back</Button>
        <p role="status" className="min-w-0 flex-1 truncate text-right text-sm text-muted-foreground">{problem}</p>
        {step < STEPS.length - 1 ? (
          <Button disabled={problem !== ""} onClick={() => setStep((v) => v + 1)}>Continue<ArrowRight /></Button>
        ) : (
          <Button disabled={saving || problem !== ""} onClick={create}><Rocket />{saving ? "Creating website…" : "Create website"}</Button>
        )}
      </div>
    </div>
  );
}
