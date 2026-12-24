import { lazy, Suspense, useState } from "react";
import { ButtonContent } from "../site/ButtonContent";
import { buttonIcons } from "@/lib/cms/button-icons";
import { Field } from "./Field";
const IconBrowser = lazy(() => import("./IconBrowser"));
export function ButtonIconPicker({
  title = "Button icon",
  icon,
  position,
  choose,
  place,
}: {
  title?: string;
  icon: string | undefined;
  position: string | undefined;
  choose: (icon: string) => void;
  place: (position: "left" | "right") => void;
}) {
  const [open, setOpen] = useState(false);
  const custom = icon && !buttonIcons.some((item) => item.id === icon);
  return (
    <div className="space-y-2">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{title}</legend>
        <div className="grid grid-cols-3 gap-2">
          {buttonIcons.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={(icon ?? "none") === id}
              onClick={() => {
                choose(id);
                setOpen(false);
              }}
              className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-md border text-xs hover:bg-muted aria-pressed:border-brand aria-pressed:bg-brand/10"
            >
              {Icon && <Icon aria-hidden="true" className="size-4" />}
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="w-full rounded-md border px-2 py-2 text-sm hover:bg-muted"
      >
        {open ? (
          "Close icon library"
        ) : custom ? (
          <ButtonContent icon={icon} position="left">
            {icon}
          </ButtonContent>
        ) : (
          "Browse all Lucide icons"
        )}
      </button>
      {open && (
        <Suspense fallback={<p>Loading icons…</p>}>
          <IconBrowser
            selected={icon ?? "none"}
            choose={(name) => {
              choose(name);
              setOpen(false);
            }}
          />
        </Suspense>
      )}
      {icon && icon !== "none" && (
        <Field label="Icon position">
          <select
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            value={position ?? "left"}
            onChange={(event) => place(event.target.value === "right" ? "right" : "left")}
          >
            <option value="left">Before text</option>
            <option value="right">After text</option>
          </select>
        </Field>
      )}
    </div>
  );
}
