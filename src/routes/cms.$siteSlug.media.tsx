import { FileDrop } from "@/components/dash/FileDrop";
import { createFileRoute } from "@tanstack/react-router";
import { FileText, Trash2 } from "lucide-react";
import { useState } from "react";


import { Field } from "@/components/dash/Field";
import { PageHeader } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/head";
import { mutate, persistMediaDelete, persistMediaPatch, removeMedia, updateMedia } from "@/lib/cms/store";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/cms/$siteSlug/media")({
  head: () => pageHead("Media library", "Images and documents that belong to this website."),
  component: Media,
});

function Media() {
  const { siteSlug } = Route.useParams();
  const { site, media } = useSiteData(siteSlug);
  const [folder, setFolder] = useState("General");
  if (!site) return null;
  const folders = [...new Set(media.map((m) => m.folder || "General"))];
  return (
    <>
      <PageHeader title="Media library" description="Images, PDF files and MP4 videos."/>
      <FileDrop siteId={site.id} folder={folder.trim() || "General"}/>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Field label="Folder for uploads" className="w-56"><Input value={folder} onChange={(e) => setFolder(e.target.value)} placeholder="General" /></Field>
        <div className="text-xs text-muted-foreground">Folders: {folders.join(", ") || "General"}</div>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {media.map((m) => (
          <figure key={m.id} className="overflow-hidden rounded-xl border bg-card shadow-soft">
            {m.kind === "image" ? <img src={m.url} alt={m.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" /> : <div className="flex aspect-[4/3] items-center justify-center bg-muted"><FileText className="size-8 text-muted-foreground" /></div>}
            <figcaption className="space-y-2 p-3">
              <p className="truncate text-sm font-medium">{m.name}</p>
              <Input aria-label={`Caption for ${m.name}`} value={m.caption ?? ""} onChange={e=>{const caption=e.target.value; mutate(st=>updateMedia(st,m.id,{caption}));persistMediaPatch(m.id,{caption});}} placeholder="Caption" />
              <Input aria-label={`Alt text for ${m.name}`} value={m.alt} onChange={(e) => { mutate((s) => updateMedia(s, m.id, { alt: e.target.value })); persistMediaPatch(m.id, { alt: e.target.value }); }} placeholder="Alt text" className="h-8" />
              <div className="flex items-center gap-2">
                <Input aria-label={`Folder for ${m.name}`} value={m.folder} onChange={(e) => { mutate((s) => updateMedia(s, m.id, { folder: e.target.value })); persistMediaPatch(m.id, { folder: e.target.value }); }} className="h-8" />
                <Button variant="ghost" size="icon" aria-label={`Delete ${m.name}`} onClick={() => { mutate((s) => removeMedia(s, m.id)); persistMediaDelete(m.id); }}><Trash2 /></Button>
              </div>
              <p className="truncate text-xs text-muted-foreground">{m.size}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
