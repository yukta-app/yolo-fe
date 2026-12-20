import { useState, useRef } from "react";
import { toast } from "sonner";
import { uploadMedia } from "@/lib/cms/api";
import { addMedia, mutate } from "@/lib/cms/store";
import type { MediaFile } from "@/lib/cms/types";

export function FileDrop({
  siteId,
  folder,
  onImage,
}: {
  siteId: string;
  folder: string;
  onImage?: (file: MediaFile) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (files: FileList | null) => {
    if (!files || !files.length || busy) return;
    const chosen = Array.from(files);
    setBusy(true);
    try {
      for (const file of chosen) {
        if (file.size > 10 * 1024 * 1024 || (onImage && !file.type.startsWith("image/")))
          throw new Error("Unsupported file");
        const saved = await uploadMedia(siteId, file, folder);
        mutate((state) => addMedia(state, saved));
        onImage?.(saved);
      }
      toast.success("Upload complete");
    } catch {
      toast.error("Upload failed. Check storage configuration, type and size.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="block cursor-pointer rounded-lg border border-dashed p-4 text-center text-sm hover:bg-accent focus-within:ring-2"
        onDragOver={(e) => e.preventDefault()}
        onDrop={async (e) => {
          e.preventDefault();
          await upload(e.dataTransfer.files);
        }}
      >
        {busy ? "Uploading…" : "Drop or choose files · 10 MB each"}
      </button>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        multiple={!onImage}
        disabled={busy}
        accept={onImage ? "image/jpeg,image/png,image/webp" : "image/jpeg,image/png,image/webp,video/mp4,application/pdf"}
        onChange={async (e) => {
          const input = e.currentTarget;
          await upload(input.files);
          input.value = "";
        }}
      />
    </>
  );
}
