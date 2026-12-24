import type { PartDesign } from "@/lib/cms/design";
import { contrastOn } from "./context";

export function partStyle(design: PartDesign | undefined) {
  const style: Record<string, string> = {};
  if (design?.background) style["--site-bg"] = design.background;
  if (design?.text) style["--site-fg"] = design.text;
  if (design?.accent) {
    style["--site-primary"] = design.accent;
    style["--site-on-primary"] = contrastOn(design.accent);
  }
  if (design?.padding !== undefined) style["--part-padding"] = design.padding + "px";
  if (design?.underlineThickness !== undefined) {
    style["--header-underline-thickness"] = design.underlineThickness + "px";
  }
  return style;
}
