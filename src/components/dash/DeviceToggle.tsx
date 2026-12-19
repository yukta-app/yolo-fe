import { Monitor, Smartphone, Tablet } from "lucide-react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export type Device = "desktop" | "tablet" | "mobile";

export const DEVICE_WIDTH: Record<Device, string> = { desktop: "100%", tablet: "820px", mobile: "390px" };

export function DeviceToggle({ value, onChange }: { value: Device; onChange: (d: Device) => void }) {
  return (
    <ToggleGroup type="single" size="sm" value={value} onValueChange={(v) => { if (v === "desktop" || v === "tablet" || v === "mobile") onChange(v); }}>
      <ToggleGroupItem value="desktop" aria-label="Desktop"><Monitor /></ToggleGroupItem>
      <ToggleGroupItem value="tablet" aria-label="Tablet"><Tablet /></ToggleGroupItem>
      <ToggleGroupItem value="mobile" aria-label="Mobile"><Smartphone /></ToggleGroupItem>
    </ToggleGroup>
  );
}
