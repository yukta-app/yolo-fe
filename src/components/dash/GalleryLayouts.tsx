import { galleryLayouts } from "@/lib/cms/gallery-layouts";

export function GalleryLayouts({
  value,
  change,
}: {
  value: string;
  change: (layout: string) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Photo layout</legend>
      <div className="grid grid-cols-2 gap-2">
        {galleryLayouts.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={value === id}
            onClick={() => change(id)}
            className="rounded-lg border p-2 text-xs hover:bg-muted aria-pressed:border-brand aria-pressed:bg-brand/10 aria-pressed:text-brand"
          >
            <svg
              viewBox="0 0 100 48"
              className="mx-auto mb-2 h-12 w-full fill-current opacity-70"
              aria-hidden="true"
            >
              <path
                d={
                  {
                    grid: "M14 0h22v22H14z M39 0h22v22H39z M64 0h22v22H64z M14 25h22v22H14z M39 25h22v22H39z M64 25h22v22H64z",
                    editorial: "M10 0h46v28H10z M59 0h31v20H59z M10 31h46v17H10z M59 23h31v25H59z",
                    masonry:
                      "M14 0h22v30H14z M39 0h22v15H39z M64 0h22v25H64z M14 33h22v15H14z M39 18h22v30H39z M64 28h22v20H64z",
                    strip: "M0 5h12v38H0z M15 5h33v38H15z M51 5h33v38H51z M87 5h13v38H87z",
                  }[id]
                }
              />
            </svg>
            {label}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Open a photo in Preview to see its caption. Edit captions in Photo Gallery using the Caption
        or Title field.
      </p>
    </fieldset>
  );
}
