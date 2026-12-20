import {FileDrop} from "./FileDrop";
import { ImageIcon, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { MediaFile } from "@/lib/cms/types";

/** Picks an image from the website's own media library. */
export function MediaPicker({ siteId,value, media, onChange, label }: { siteId:string;value: string; media: MediaFile[]; onChange: (url: string) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const images = media.filter((m) => m.kind === "image");
  return (
    <div className="flex items-center gap-2">
      {value ? <img src={value} alt="" className="size-10 shrink-0 rounded-md border object-cover" /> : <span className="flex size-10 shrink-0 items-center justify-center rounded-md border bg-muted"><ImageIcon className="size-4 text-muted-foreground" /></span>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" size="sm" aria-label={`Choose ${label}`}>{value ? "Change" : "Choose image"}</Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80">
          <p className="mb-2 text-xs font-medium text-muted-foreground">Media library</p>
          <FileDrop siteId={siteId} folder="General" onImage={file=>{onChange(file.url);setOpen(false);}}/>
          {images.length === 0 ? (
            <p className="text-sm text-muted-foreground">No images in this website's library yet.</p>
          ) : (
            <div className="grid max-h-64 grid-cols-3 gap-2 overflow-y-auto">
              {images.map((m) => (
                <button key={m.id} type="button" title={m.alt || m.name} onClick={() => { onChange(m.url); setOpen(false); }} className="overflow-hidden rounded-md border hover:ring-2 hover:ring-brand">
                  <img src={m.url} alt={m.alt || m.name} loading="lazy" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </PopoverContent>
      </Popover>
      {value ? <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${label}`} onClick={() => onChange("")}><X /></Button> : null}
    </div>
  );
}
