import { Field } from "@/components/dash/Field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { FONT_OPTIONS } from "@/lib/cms/templates";
import type { Theme } from "@/lib/cms/types";

const COLORS: { key: "primary" | "secondary" | "accent" | "background" | "text"; label: string }[] = [
  { key: "primary", label: "Primary" },
  { key: "secondary", label: "Secondary" },
  { key: "accent", label: "Accent" },
  { key: "background", label: "Background" },
  { key: "text", label: "Text" },
];

function FontSelect({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
        <SelectContent>
          {FONT_OPTIONS.map((f) => (
            <SelectItem key={f} value={f}><span style={{ fontFamily: `"${f}"` }}>{f}</span></SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

export function ThemeEditor({ theme, onChange }: { theme: Theme; onChange: (theme: Theme) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-3 text-sm font-medium">Colors</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {COLORS.map(({ key, label }) => (
            <label key={key} className="block rounded-lg border bg-card p-2.5">
              <input
                type="color"
                aria-label={`${label} color`}
                value={theme[key]}
                onChange={(e) => onChange({ ...theme, [key]: e.target.value })}
                className="h-10 w-full cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span className="mt-1.5 block text-xs font-medium">{label}</span>
              <span className="block text-[11px] uppercase text-muted-foreground">{theme[key]}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FontSelect label="Heading font" value={theme.headingFont} onChange={(v) => onChange({ ...theme, headingFont: v })} />
        <FontSelect label="Body font" value={theme.bodyFont} onChange={(v) => onChange({ ...theme, bodyFont: v })} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Button style">
          <ToggleGroup type="single" variant="outline" value={theme.buttonStyle} onValueChange={(v) => { if (v === "solid" || v === "outline" || v === "pill") onChange({ ...theme, buttonStyle: v }); }} className="justify-start">
            <ToggleGroupItem value="solid">Solid</ToggleGroupItem>
            <ToggleGroupItem value="outline">Outline</ToggleGroupItem>
            <ToggleGroupItem value="pill">Pill</ToggleGroupItem>
          </ToggleGroup>
        </Field>
        <Field label="Section spacing">
          <ToggleGroup type="single" variant="outline" value={theme.spacing} onValueChange={(v) => { if (v === "compact" || v === "comfortable" || v === "spacious") onChange({ ...theme, spacing: v }); }} className="justify-start">
            <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
            <ToggleGroupItem value="comfortable">Comfortable</ToggleGroupItem>
            <ToggleGroupItem value="spacious">Spacious</ToggleGroupItem>
          </ToggleGroup>
        </Field>
      </div>
      <Field label={`Corner radius — ${theme.radius}px`}>
        <Slider aria-label="Corner radius" min={0} max={28} step={1} value={[theme.radius]} onValueChange={(v) => onChange({ ...theme, radius: v[0] ?? 0 })} className="py-2" />
      </Field>
    </div>
  );
}
