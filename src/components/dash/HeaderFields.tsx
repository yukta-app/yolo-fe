import { useState } from "react";
import { Input } from "@/components/ui/input";
import { mutate, persistWebsitePatch, updateSite } from "@/lib/cms/store";
import type { MediaFile, Website } from "@/lib/cms/types";
import { Field } from "./Field";
import { MediaPicker } from "./MediaPicker";

export function HeaderFields({
  site,
  media,
  canManage,
}: {
  site: Website;
  media: MediaFile[];
  canManage: boolean;
}) {
  const [emptyName, setEmptyName] = useState(false);
  if (!canManage)
    return (
      <p className="text-sm text-muted-foreground">
        Only website owners and administrators can edit the shared header.
      </p>
    );
  function save(patch: Partial<Website>) {
    mutate((state) => updateSite(state, site.id, patch));
    persistWebsitePatch(site.id, patch, true);
  }
  return (
    <div className="space-y-5">
      <p className="rounded-lg bg-brand-soft p-3 text-sm">
        Changes save automatically across all pages, including published pages.
      </p>
      <Field label="Site name">
        <Input
          required
          maxLength={160}
          value={emptyName ? "" : site.name}
          aria-invalid={emptyName}
          onChange={(event) => {
            const name = event.target.value;
            setEmptyName(!name.trim());
            if (name.trim()) save({ name });
          }}
          onBlur={() => setEmptyName(false)}
        />
      </Field>
      {emptyName ? (
        <p role="alert" className="text-sm text-destructive">
          Enter a name to replace the current one.
        </p>
      ) : null}
      <div className="space-y-2">
        <p className="text-sm font-medium">Header logo</p>
        <MediaPicker
          siteId={site.id}
          value={site.theme.logoUrl ?? ""}
          media={media}
          label="header logo"
          onChange={(logoUrl) => save({ theme: { ...site.theme, logoUrl } })}
        />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Upload a logo or choose one from your media library. Removing it restores the template
          icon.
        </p>
      </div>
    </div>
  );
}
