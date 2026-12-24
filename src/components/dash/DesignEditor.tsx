import { MotionSelect } from "./MotionSelect";
import { ButtonIconPicker } from "./ButtonIconPicker";
import { Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { MediaPicker } from "./MediaPicker";
import { Field } from "./Field";
import {
  activeLinkStyles,
  layoutFor,
  layouts,
  underlineThicknessRange,
  type DesignPart,
  type PartDesign,
} from "@/lib/cms/design";
import type { MediaFile, Page, TemplateKit, Theme } from "@/lib/cms/types";
import { contrastOn } from "@/components/site/context";
import { cn } from "@/lib/utils";

function LayoutSketch({ layout }: { layout: string }) {
  return (
    <span
      aria-hidden
      className="mb-3 flex h-16 flex-col justify-center gap-1.5 rounded-md border bg-background p-2 text-brand"
    >
      {layout === "topbar" ? <span className="h-1.5 bg-current" /> : null}
      {["classic", "topbar", "minimal"].includes(layout) ? (
        <span className="flex items-center gap-1">
          <span className="mr-auto h-3 w-1/4 rounded-sm bg-current" />
          {[1, 2, 3].map((n) => (
            <span key={n} className="h-1 w-[10%] bg-current opacity-40" />
          ))}
          {layout === "classic" ? <span className="h-3 w-1/6 rounded-sm bg-current" /> : null}
        </span>
      ) : layout === "centered" ? (
        <>
          <span className="mx-auto h-2 w-1/3 bg-current" />
          <span className="mx-auto h-1 w-3/4 bg-current opacity-40" />
        </>
      ) : layout === "compact" ? (
        <>
          <span className="h-2 w-1/4 bg-current" />
          <span className="h-1 w-full bg-current opacity-40" />
          <span className="ml-auto h-1 w-1/2 bg-current opacity-40" />
        </>
      ) : (
        <span
          className={cn(
            "flex h-full items-center gap-2",
            layout === "panel" && "flex-row-reverse",
            layout === "stacked" && "mx-auto w-2/3 flex-col gap-1",
          )}
        >
          <span
            className={cn("flex w-full flex-col gap-1", layout === "panel" && "bg-brand-soft p-2")}
          >
            <span className="h-1.5 w-2/3 bg-current" />
            <span className="h-1 bg-current opacity-30" />
          </span>
          {layout === "columns" ? (
            [1, 2].map((n) => (
              <span key={n} className="grid w-1/2 gap-1">
                {[1, 2, 3].map((m) => (
                  <span key={m} className="h-1 bg-current opacity-50" />
                ))}
              </span>
            ))
          ) : (
            <span className="grid w-full gap-1">
              <span className="h-1.5 border border-current opacity-50" />
              <span className="h-2 border border-current opacity-50" />
              <span className="h-1 w-1/2 bg-current" />
            </span>
          )}
        </span>
      )}
    </span>
  );
}

function Option({
  label,
  checked,
  change,
}: {
  label: string;
  checked: boolean;
  change: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      {label}
      <Switch checked={checked} onCheckedChange={change} />
    </label>
  );
}

function Range({
  label,
  value,
  min,
  max,
  step = 2,
  change,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  change: (value: number) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between">
        {label}
        <span className="text-muted-foreground">{value}px</span>
      </span>
      <input
        className="mt-2 w-full accent-brand"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </label>
  );
}

const colors: { key: "background" | "text" | "accent"; label: string }[] = [
  { key: "background", label: "Background" },
  { key: "text", label: "Text" },
  { key: "accent", label: "Accent" },
];

export function DesignEditor({
  siteId,
  media,
  part,
  theme,
  kit,
  change,
  pages,
  boutique,
}: {
  siteId: string;
  media: MediaFile[];
  part: DesignPart;
  theme: Theme;
  kit: TemplateKit;
  change: (theme: Theme) => void;
  pages: Page[];
  boutique: boolean;
}) {
  const design = theme.design?.[part] ?? {};
  const layout = layoutFor(part, theme, kit);
  const target = pages.find((page) =>
    design.actionPageId ? page.id === design.actionPageId : page.slug === "contact",
  );
  function update(patch: PartDesign) {
    change({ ...theme, design: { ...theme.design, [part]: { ...design, ...patch } } });
  }
  function reset() {
    const next = { ...theme.design };
    delete next[part];
    change({ ...theme, design: next });
  }
  const defaults =
    part === "footer"
      ? { background: theme.secondary, text: contrastOn(theme.secondary), accent: theme.accent }
      : { background: theme.background, text: theme.text, accent: theme.primary };
  const padding =
    part === "header"
      ? layout === "minimal" || layout === "centered"
        ? 24
        : 16
      : part === "footer"
        ? layout === "compact"
          ? 28
          : 56
        : { compact: 56, comfortable: 80, spacious: 112 }[theme.spacing];
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Layout</h2>
        <Button size="sm" variant="ghost" disabled={!theme.design?.[part]} onClick={reset}>
          <RotateCcw />
          Reset design
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {layouts[part].map((choice) => (
          <button
            type="button"
            key={choice.id}
            aria-pressed={layout === choice.id}
            onClick={() => update({ layout: choice.id })}
            className="rounded-lg border p-2.5 text-left hover:border-brand/60 aria-pressed:border-brand aria-pressed:bg-brand-soft/40"
          >
            <LayoutSketch layout={choice.id} />
            <span className="flex items-center justify-between gap-1 text-sm font-medium">
              {choice.label}
              {layout === choice.id ? <Check className="size-4 text-brand" /> : null}
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">{choice.detail}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 border-t pt-5">
        {colors.map(({ key, label }) => (
          <label key={key} className="min-w-0 text-xs font-medium">
            <input
              type="color"
              value={design[key] ?? defaults[key]}
              onChange={(event) => update({ [key]: event.target.value })}
              className="mb-1 block h-9 w-full cursor-pointer rounded border bg-background p-1"
            />
            {label}
          </label>
        ))}
      </div>
      <Range
        label="Vertical padding"
        value={design.padding ?? padding}
        min={4}
        max={part === "header" ? 48 : 128}
        change={(value) => update({ padding: value })}
      />
      {part === "header" ? (
        <>
          <Field
            label="Current page highlight"
            hint="This style also applies on hover and keyboard focus. Try it in the preview."
          >
            <select
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              value={design.activeLink ?? "underline"}
              onChange={(event) => update({ activeLink: event.target.value })}
            >
              {activeLinkStyles.map((style) => (
                <option key={style.id} value={style.id}>
                  {style.label}
                </option>
              ))}
            </select>
          </Field>
          <MotionSelect
            setting="headerHover"
            value={design.headerHover}
            change={(headerHover) => update({ headerHover })}
          />
          {design.headerHover === "underline" ? (
            <Range
              label="Underline thickness"
              value={design.underlineThickness ?? underlineThicknessRange.min}
              min={underlineThicknessRange.min}
              max={underlineThicknessRange.max}
              step={1}
              change={(underlineThickness) => update({ underlineThickness })}
            />
          ) : null}
          {theme.logoUrl ? (
            <>
              <Range
                label="Logo height"
                value={design.logoHeight ?? 40}
                min={20}
                max={96}
                change={(value) => update({ logoHeight: value })}
              />
              <Option
                label="Show site name"
                checked={!design.hideName}
                change={(visible) => update({ hideName: !visible })}
              />
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              Upload a logo under Pages → Header to adjust its size.
            </p>
          )}
          {layout === "classic" || (boutique && !design.layout) ? (
            <>
              <Field
                label="Button destination"
                hint={
                  target && target.status !== "published"
                    ? "Publish this page to show the button on your website."
                    : "Choosing a page also updates the button text."
                }
              >
                <select
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  value={target?.id ?? ""}
                  onChange={(event) => {
                    const page = pages.find((item) => item.id === event.target.value);
                    if (page)
                      update({ actionPageId: page.id, actionLabel: page.title.slice(0, 32) });
                  }}
                >
                  {!target && (
                    <option disabled value="">
                      Choose a page
                    </option>
                  )}
                  {pages.map((page) => (
                    <option key={page.id} value={page.id}>
                      {page.title}
                      {page.status !== "published" ? " (draft)" : ""}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Button text" hint="Leave blank to hide the button.">
                <Input
                  maxLength={32}
                  value={design.actionLabel ?? (boutique ? "Visit Us" : "Contact us")}
                  onChange={(e) => update({ actionLabel: e.target.value })}
                />
              </Field>
              <ButtonIconPicker
                icon={design.actionIcon}
                position={design.actionIconPosition}
                choose={(actionIcon) => update({ actionIcon })}
                place={(actionIconPosition) => update({ actionIconPosition })}
              />
            </>
          ) : null}
        </>
      ) : null}
      {part === "contact" ? (
        <>
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Field style</h3>
            <div className="flex flex-wrap gap-2">
              {(
                ["outline", "underline", "filled"] satisfies NonNullable<PartDesign["fieldStyle"]>[]
              ).map((style) => (
                <Button
                  key={style}
                  className="capitalize"
                  variant={(design.fieldStyle ?? "outline") === style ? "secondary" : "outline"}
                  size="sm"
                  aria-pressed={(design.fieldStyle ?? "outline") === style}
                  onClick={() => update({ fieldStyle: style })}
                >
                  {style}
                </Button>
              ))}
            </div>
          </div>
          <ButtonIconPicker
            title="Default submit button icon"
            icon={design.actionIcon}
            position={design.actionIconPosition}
            choose={(actionIcon) => update({ actionIcon })}
            place={(actionIconPosition) => update({ actionIconPosition })}
          />
          <Option
            label="Full-width submit button"
            checked={design.fullButton ?? false}
            change={(fullButton) => update({ fullButton })}
          />
        </>
      ) : null}
      {part === "footer" ? (
        <>
          <fieldset className="space-y-4 border-t pt-4">
            <legend className="pr-3 text-sm font-semibold">Footer logo</legend>
            <MediaPicker
              siteId={siteId}
              media={media}
              label="footer logo"
              value={design.logoUrl || (design.showLogo ? (theme.logoUrl ?? "") : "")}
              onChange={(logoUrl) => update({ logoUrl, showLogo: Boolean(logoUrl) })}
            />
            {theme.logoUrl && (design.logoUrl || !design.showLogo) ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => update({ logoUrl: "", showLogo: true })}
              >
                Use header logo
              </Button>
            ) : null}
            {design.logoUrl || theme.logoUrl ? (
              <Option
                label="Show logo"
                checked={design.showLogo ?? false}
                change={(showLogo) => update({ showLogo })}
              />
            ) : null}
            {design.showLogo && (design.logoUrl || theme.logoUrl) ? (
              <>
                <Field label="Logo placement">
                  <select
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                    value={design.logoPosition ?? (layout === "centered" ? "top" : "brand")}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (
                        value === "top" ||
                        value === "brand" ||
                        value === "inline" ||
                        value === "bottom"
                      )
                        update({ logoPosition: value });
                    }}
                  >
                    <option value="inline">Beside site name</option>
                    <option value="top">Top of footer</option>
                    <option value="brand">
                      {layout === "centered" ? "Below site name" : "In brand column"}
                    </option>
                    <option value="bottom">Above copyright</option>
                  </select>
                </Field>
                <div role="group" aria-label="Logo alignment" className="grid grid-cols-3 gap-1">
                  {(
                    ["left", "center", "right"] satisfies NonNullable<PartDesign["logoAlign"]>[]
                  ).map((align) => {
                    const active =
                      (design.logoAlign ?? (layout === "centered" ? "center" : "left")) === align;
                    return (
                      <Button
                        size="sm"
                        key={align}
                        variant={active ? "secondary" : "outline"}
                        className="capitalize"
                        aria-pressed={active}
                        onClick={() => update({ logoAlign: align })}
                      >
                        {align}
                      </Button>
                    );
                  })}
                </div>
                <Range
                  label="Footer logo height"
                  value={design.logoHeight ?? 48}
                  min={20}
                  max={128}
                  change={(logoHeight) => update({ logoHeight })}
                />
              </>
            ) : null}
          </fieldset>
          <Option
            label="Show social links"
            checked={design.showSocial ?? boutique}
            change={(showSocial) => update({ showSocial })}
          />
        </>
      ) : null}
    </div>
  );
}
