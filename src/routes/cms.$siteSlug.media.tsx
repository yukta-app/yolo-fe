import { createFileRoute } from "@tanstack/react-router";
import { FileText, Plus, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";
import { PageHeader } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/head";
import { addMedia, mutate, newId, persistMedia, persistMediaDelete, persistMediaPatch, removeMedia, updateMedia } from "@/lib/cms/store";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/cms/$siteSlug/media")({
  head: () => pageHead("Media library", "Images and documents that belong to this website."),
  component: Media,
});

function fileKind(type: string): "image" | "video" | "document" {
  if (type.startsWith("image/")) return "image";
  if (type.startsWith("video/")) return "video";
  return "document";
}

function Media() {
  const { siteSlug } = Route.useParams();
  const { site, media } = useSiteData(siteSlug);
  const inputRef = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState("General");
  if (!site) return null;
  const folders = [...new Set(media.map((m) => m.folder || "General"))];
  const onUpload = async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      const url = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.addEventListener("load", () => resolve(typeof reader.result === "string" ? reader.result : ""));
        reader.addEventListener("error", () => reject(reader.error));
        reader.readAsDataURL(file);
      });
      const item = { id: newId(), siteId: site.id, name: file.name, url, kind: fileKind(file.type), folder: folder.trim() || "General", alt: file.name.replace(/\.[^.]+$/, ""), size: `${Math.max(1, Math.round(file.size / 1024))} KB` } as const;
      mutate((s) => addMedia(s, item));
      persistMedia(item);
    }
    toast.success("Upload complete");
    if (inputRef.current) inputRef.current.value = "";
  };
  return (
    <>
      <PageHeader title="Media library" description="Files belong to this website only." actions={<Button onClick={() => inputRef.current?.click()}><Upload />Upload</Button>} />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Field label="Folder for uploads" className="w-56"><Input value={folder} onChange={(e) => setFolder(e.target.value)} placeholder="General" /></Field>
        <div className="text-xs text-muted-foreground">Folders: {folders.join(", ") || "General"}</div>
        <input ref={inputRef} type="file" multiple accept="image/*,video/*,.pdf,.doc,.docx" className="hidden" onChange={(e) => void onUpload(e.target.files)} />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {media.map((m) => (
          <figure key={m.id} className="overflow-hidden rounded-xl border bg-card shadow-soft">
            {m.kind === "image" ? <img src={m.url} alt={m.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" /> : <div className="flex aspect-[4/3] items-center justify-center bg-muted"><FileText className="size-8 text-muted-foreground" /></div>}
            <figcaption className="space-y-2 p-3">
              <p className="truncate text-sm font-medium">{m.name}</p>
              <Input aria-label={`Alt text for ${m.name}`} value={m.alt} onChange={(e) => { mutate((s) => updateMedia(s, m.id, { alt: e.target.value })); persistMediaPatch(m.id, { alt: e.target.value }); }} placeholder="Alt text" className="h-8" />
              <div className="flex items-center gap-2">
                <Input aria-label={`Folder for ${m.name}`} value={m.folder} onChange={(e) => { mutate((s) => updateMedia(s, m.id, { folder: e.target.value })); persistMediaPatch(m.id, { folder: e.target.value }); }} className="h-8" />
                <Button variant="ghost" size="icon" aria-label={`Delete ${m.name}`} onClick={() => { mutate((s) => removeMedia(s, m.id)); persistMediaDelete(m.id); }}><Trash2 /></Button>
              </div>
              <p className="truncate text-xs text-muted-foreground">{m.size}</p>
            </figcaption>
          </figure>
        ))}
        {media.length === 0 ? <button type="button" onClick={() => inputRef.current?.click()} className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-card text-sm text-muted-foreground"><Plus className="size-5" />Upload first file</button> : null}
      </div>
    </>
  );
}
