import { useState, type ReactNode } from "react";
import {
  ChevronDown,
  Palette,
  Type,
  MousePointer2,
  Columns2,
  ImageIcon,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import { Field } from "@/components/dash/Field";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FONT_OPTIONS } from "@/lib/cms/templates";
import { measures, palettes, scaleValue, type ScaleKey } from "@/lib/cms/theme-settings";
import type { Theme } from "@/lib/cms/types";

const COLORS: { key: "primary" | "secondary" | "accent" | "background" | "text"; label: string }[] =
  [
    { key: "primary", label: "Primary" },
    { key: "secondary", label: "Secondary" },
    { key: "accent", label: "Accent" },
    { key: "background", label: "Background" },
    { key: "text", label: "Text" },
  ];

function Group({
  label,
  icon: Icon,
  children,
  open = false,
}: {
  label: string;
  icon: LucideIcon;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details open={open} className="group border-b last:border-0">
      <summary className="flex cursor-pointer list-none items-center gap-3 py-4 text-sm font-semibold">
        <Icon className="size-4 text-brand" />
        {label}
        <ChevronDown className="ml-auto size-4 text-muted-foreground group-open:rotate-180" />
      </summary>
      <div className="space-y-5 pb-5">{children}</div>
    </details>
  );
}

function ColorField({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (color: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && !/^#?[0-9a-f]{6}$/i.test(draft);
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium">{label}</p>
      <div className="flex items-center gap-2 rounded-md border p-1.5 focus-within:ring-1 focus-within:ring-ring">
        <input
          type="color"
          aria-label={label + " color"}
          value={value}
          onChange={(e) => {
            setDraft(null);
            change(e.target.value);
          }}
          className="h-8 w-9 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
        />
        <input
          aria-label={label + " hex"}
          aria-invalid={invalid}
          className="min-w-0 flex-1 bg-transparent font-mono text-xs uppercase outline-none"
          value={draft ?? value}
          maxLength={7}
          onChange={(event) => {
            const raw = event.target.value.trim();
            setDraft(raw);
            if (/^#?[0-9a-f]{6}$/i.test(raw)) change("#" + raw.replace(/^#/, ""));
          }}
          onBlur={() => setDraft(null)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
      </div>
      {invalid ? <p className="mt-1 text-xs text-destructive">Use six hex digits.</p> : null}
    </div>
  );
}

function FontSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Field label={label}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FONT_OPTIONS.map((f) => (
            <SelectItem key={f} value={f}>
              <span style={{ fontFamily: f }}>{f}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

function Choices<T extends string>({
  label,
  values,
  current,
  change,
}: {
  label: string;
  values: T[];
  current: T;
  change: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <Button
            key={value}
            type="button"
            size="sm"
            className="flex-1 capitalize"
            variant={value === current ? "secondary" : "outline"}
            aria-pressed={value === current}
            onClick={() => change(value)}
          >
            {value}
          </Button>
        ))}
      </div>
    </div>
  );
}

function withoutScale(theme: Theme, key: ScaleKey): Theme {
  const { scale, ...base } = theme;
  const next = { ...scale };
  delete next[key];
  return Object.keys(next).length ? { ...base, scale: next } : base;
}

export function ThemeEditor({
  theme,
  onChange,
}: {
  theme: Theme;
  onChange: (theme: Theme) => void;
}) {
  const sliders = (...keys: ScaleKey[]) =>
    keys.map((key) => {
      const { label, min, max, step, unit } = measures[key];
      const value = scaleValue(theme, key);
      const custom = theme.scale?.[key] !== undefined;
      return (
        <div key={key}>
          <div className="mb-1 flex items-center gap-2 text-sm">
            <span>{label}</span>
            {custom ? (
              <button
                type="button"
                className="p-1 text-muted-foreground hover:text-brand"
                aria-label={"Reset " + label}
                title="Use template value"
                onClick={() => onChange(withoutScale(theme, key))}
              >
                <RotateCcw className="size-3.5" />
              </button>
            ) : null}
            <span className="ml-auto text-xs tabular-nums text-muted-foreground">
              {custom ? value + unit : "Auto"}
            </span>
          </div>
          <input
            type="range"
            className="block h-5 w-full cursor-pointer accent-brand"
            min={min}
            max={max}
            step={step}
            value={value}
            aria-label={label}
            aria-valuetext={custom ? value + unit : "Auto"}
            onChange={(e) =>
              onChange({ ...theme, scale: { ...theme.scale, [key]: e.target.valueAsNumber } })
            }
          />
        </div>
      );
    });
  return (
    <div className="@container">
      <Group label="Colors" icon={Palette} open>
        <div className="grid grid-cols-2 gap-2 @sm:grid-cols-3">
          {palettes.map(({ name, ...colors }) => (
            <button
              type="button"
              key={name}
              aria-pressed={COLORS.every(
                ({ key }) => theme[key].toLowerCase() === colors[key].toLowerCase(),
              )}
              onClick={() => onChange({ ...theme, ...colors })}
              className="rounded-lg border p-2 text-left text-xs font-medium hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand-soft"
            >
              <span className="mb-2 flex h-6 overflow-hidden rounded border">
                {COLORS.map(({ key }) => (
                  <span key={key} className="flex-1" style={{ backgroundColor: colors[key] }} />
                ))}
              </span>
              {name}
            </button>
          ))}
        </div>
        <div className="grid gap-3 @xs:grid-cols-2">
          {COLORS.map(({ key, label }) => (
            <ColorField
              key={key}
              label={label}
              value={theme[key]}
              change={(value) => onChange({ ...theme, [key]: value })}
            />
          ))}
        </div>
      </Group>
      <Group label="Typography" icon={Type}>
        <div className="grid gap-3 @sm:grid-cols-2">
          <FontSelect
            label="Heading font"
            value={theme.headingFont}
            onChange={(headingFont) => onChange({ ...theme, headingFont })}
          />
          <FontSelect
            label="Body font"
            value={theme.bodyFont}
            onChange={(bodyFont) => onChange({ ...theme, bodyFont })}
          />
        </div>
        {sliders("heroSize", "titleSize", "headingWeight", "tracking", "bodySize", "lineHeight")}
      </Group>
      <Group label="Buttons" icon={MousePointer2}>
        <Choices
          label="Button style"
          current={theme.buttonStyle}
          values={["solid", "outline", "pill"]}
          change={(buttonStyle) => onChange({ ...theme, buttonStyle })}
        />
        {sliders("buttonSize", "buttonPadding", "buttonInset")}
        {theme.buttonStyle !== "pill" ? sliders("buttonRadius") : null}
      </Group>
      <Group label="Layout and spacing" icon={Columns2}>
        <Choices
          label="Section spacing"
          current={theme.spacing}
          values={["compact", "comfortable", "spacious"]}
          change={(spacing) => onChange({ ...withoutScale(theme, "vertical"), spacing })}
        />
        {sliders("width", "inset", "vertical")}
        <Field label={"Corner radius · " + theme.radius + "px"}>
          <input
            type="range"
            className="block w-full accent-brand"
            aria-label="Corner radius"
            min={0}
            max={48}
            value={theme.radius}
            onChange={(e) => onChange({ ...theme, radius: e.target.valueAsNumber })}
          />
        </Field>
      </Group>
      <Group label="Photography" icon={ImageIcon}>
        {sliders("imageRadius", "shade")}
        <p className="text-xs text-muted-foreground">
          Darkness applies to photos behind hero text. Image corners apply to inline photos.
        </p>
      </Group>
    </div>
  );
}
