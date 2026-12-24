import { motionOptions } from "./motion-options";
import type { TemplateKit, Theme } from "./types";

export type DesignPart = "header" | "contact" | "footer";
export type DesignTab = "theme" | DesignPart;

export const designTabs: { id: DesignTab; label: string }[] = [
  { id: "theme", label: "Theme" },
  { id: "header", label: "Header" },
  { id: "contact", label: "Contact form" },
  { id: "footer", label: "Footer" },
];

export const activeLinkStyles = [
  { id: "underline", label: "Underline" },
  { id: "primary", label: "Primary color" },
  { id: "both", label: "Primary color and underline" },
  { id: "filled", label: "Filled background" },
];

export const underlineThicknessRange = { min: 1, max: 5 };

export interface PartDesign {
  activeLink?: string;
  headerHover?: string;
  underlineThickness?: number;
  layout?: string;
  background?: string;
  text?: string;
  accent?: string;
  padding?: number;
  logoHeight?: number;
  hideName?: boolean;
  actionPageId?: string;
  actionLabel?: string;
  actionIcon?: string;
  actionIconPosition?: "left" | "right";
  fieldStyle?: "outline" | "underline" | "filled";
  fullButton?: boolean;
  showSocial?: boolean;
  showLogo?: boolean;
  logoUrl?: string;
  logoPosition?: "top" | "brand" | "inline" | "bottom";
  logoAlign?: "left" | "center" | "right";
}

export const layouts: Record<DesignPart, { id: string; label: string; detail: string }[]> = {
  header: [
    { id: "minimal", label: "Minimal", detail: "Brand and navigation in one row" },
    { id: "centered", label: "Centered", detail: "Masthead above the menu" },
    { id: "classic", label: "With button", detail: "Highlight a page of your choice" },
    { id: "topbar", label: "Contact bar", detail: "Phone, email and opening hours" },
  ],
  contact: [
    { id: "split", label: "Side by side", detail: "Details beside the form" },
    { id: "stacked", label: "Centered", detail: "One narrow column" },
    { id: "panel", label: "Panel", detail: "Form first, details in a tinted panel" },
  ],
  footer: [
    { id: "columns", label: "Columns", detail: "Brand, links and contact details" },
    { id: "centered", label: "Centered", detail: "Stacked with centered branding" },
    { id: "compact", label: "Compact", detail: "Horizontal links and a slim sign-off" },
  ],
};

export function layoutFor(part: DesignPart, theme: Theme, kit: TemplateKit) {
  const layout = theme.design?.[part]?.layout;
  if (layout && layouts[part].some((item) => item.id === layout)) return layout;
  return part === "contact" ? "split" : kit[part];
}

export function validDesign(value: unknown) {
  if (value === undefined) return true;
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.entries(value).every(([part, settings]) => {
    if (part !== "header" && part !== "footer" && part !== "contact") return false;
    if (!settings || typeof settings !== "object" || Array.isArray(settings)) return false;
    return Object.entries(settings).every(([key, v]) => {
      if (key === "logoUrl") return part === "footer" && typeof v === "string";
      if (key === "logoPosition")
        return (
          part === "footer" && (v === "top" || v === "brand" || v === "inline" || v === "bottom")
        );
      if (key === "logoAlign")
        return part === "footer" && (v === "left" || v === "center" || v === "right");
      if (key === "layout") return layouts[part].some((item) => item.id === v);
      if (["background", "text", "accent"].includes(key))
        return typeof v === "string" && /^#[\da-f]{6}$/i.test(v);
      if (key === "padding" || key === "logoHeight")
        return typeof v === "number" && v >= 0 && v <= 128;
      if (key === "actionPageId") return typeof v === "string" && v.length > 0;
      if (key === "headerHover")
        return (
          part === "header" &&
          typeof v === "string" &&
          Object.hasOwn(motionOptions.headerHover.choices, v)
        );
      if (key === "activeLink")
        return part === "header" && activeLinkStyles.some((style) => style.id === v);
      if (key === "underlineThickness")
        return (
          part === "header" &&
          typeof v === "number" &&
          Number.isInteger(v) &&
          v >= underlineThicknessRange.min &&
          v <= underlineThicknessRange.max
        );
      if (key === "actionIcon")
        return part !== "footer" && typeof v === "string" && /^[a-z0-9-]{1,80}$/.test(v);
      if (key === "actionIconPosition") return part !== "footer" && (v === "left" || v === "right");
      if (key === "actionLabel") return typeof v === "string";
      if (key === "fieldStyle") return v === "outline" || v === "underline" || v === "filled";
      return (
        ["hideName", "fullButton", "showSocial", "showLogo"].includes(key) && typeof v === "boolean"
      );
    });
  });
}
