import { ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const formats = ["image/jpeg", "image/png", "image/webp"];

export function WebsitePhoto({
  label,
  file,
  change,
  logo = false,
}: {
  label: string;
  file: File | null;
  change: (file: File | null) => void;
  logo?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function choose(photo: File | undefined) {
    if (!photo) return;
    if (!formats.includes(photo.type) || !photo.size || photo.size > 10 * 1024 * 1024) {
      setError("Choose a JPEG, PNG or WebP image up to 10 MB.");
      return;
    }
    setError("");
    change(photo);
  }
  return (
    <div className="min-w-0 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{label}</span>
        {file ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            aria-label={"Remove " + label}
            onClick={() => {
              change(null);
              setError("");
            }}
          >
            <X />
            Remove
          </Button>
        ) : null}
      </div>
      <input
        type="file"
        hidden
        ref={input}
        accept={formats.join(",")}
        aria-label={label}
        onChange={(event) => {
          choose(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        className="flex h-40 w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border border-dashed bg-muted/30 text-sm hover:border-brand hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-brand"
        onClick={() => input.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          choose(event.dataTransfer.files[0]);
        }}
        aria-label={(file ? "Replace " : "Choose ") + label}
      >
        {preview && file ? (
          <img
            alt={label + " preview"}
            src={preview}
            className={cn("min-h-0 w-full flex-1", logo ? "object-contain p-3" : "object-cover")}
          />
        ) : (
          <ImagePlus className="size-6 text-muted-foreground" />
        )}
        <span className={cn("block max-w-full truncate px-3", file && "pb-2")}>
          {file ? "Replace · " + file.name : "Drop image or choose file"}
        </span>
      </button>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
