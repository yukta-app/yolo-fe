import type { Theme } from "./types";

export const palettes = [
  {
    name: "Espresso",
    primary: "#70452f",
    secondary: "#38271e",
    accent: "#efc79c",
    background: "#fff8ee",
    text: "#322821",
  },
  {
    name: "Olive",
    primary: "#526243",
    secondary: "#25382f",
    accent: "#dacda6",
    background: "#f7f5ec",
    text: "#242e25",
  },
  {
    name: "Rosewood",
    primary: "#8d3948",
    secondary: "#482431",
    accent: "#ffc8bb",
    background: "#fff5f2",
    text: "#371f2b",
  },
  {
    name: "Midnight",
    primary: "#e8be82",
    secondary: "#101b25",
    accent: "#dce5e7",
    background: "#182937",
    text: "#f7f4ee",
  },
  {
    name: "Indigo",
    primary: "#3c4b97",
    secondary: "#272c54",
    accent: "#bfc9ff",
    background: "#f5f6ff",
    text: "#20243b",
  },
  {
    name: "Graphite",
    primary: "#262626",
    secondary: "#161616",
    accent: "#edeae4",
    background: "#ffffff",
    text: "#252525",
  },
];

export interface ThemeScale {
  heroSize: number;
  titleSize: number;
  headingWeight: number;
  tracking: number;
  bodySize: number;
  lineHeight: number;
  width: number;
  inset: number;
  vertical: number;
  imageRadius: number;
  buttonRadius: number;
  buttonSize: number;
  buttonPadding: number;
  buttonInset: number;
  shade: number;
}

export type ScaleKey = keyof ThemeScale;
type Setting = {
  label: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  unit: string;
};
export const measures: Record<ScaleKey, Setting> = {
  heroSize: { label: "Hero heading", min: 36, max: 148, step: 2, initial: 80, unit: "px" },
  titleSize: { label: "Section headings", min: 24, max: 88, step: 2, initial: 40, unit: "px" },
  headingWeight: { label: "Heading weight", min: 400, max: 800, step: 100, initial: 600, unit: "" },
  tracking: { label: "Heading letter spacing", min: -2, max: 5, step: 0.1, initial: 0, unit: "px" },
  bodySize: { label: "Body text", min: 14, max: 24, step: 1, initial: 16, unit: "px" },
  lineHeight: { label: "Body line height", min: 1.2, max: 2.2, step: 0.05, initial: 1.6, unit: "" },
  width: { label: "Content width", min: 800, max: 1680, step: 16, initial: 1152, unit: "px" },
  inset: { label: "Side margins", min: 12, max: 96, step: 2, initial: 32, unit: "px" },
  vertical: { label: "Section padding", min: 8, max: 160, step: 2, initial: 80, unit: "px" },
  imageRadius: { label: "Image corners", min: 0, max: 64, step: 1, initial: 0, unit: "px" },
  buttonRadius: { label: "Button corners", min: 0, max: 48, step: 1, initial: 0, unit: "px" },
  buttonSize: { label: "Button text", min: 12, max: 22, step: 1, initial: 14, unit: "px" },
  buttonPadding: { label: "Vertical padding", min: 6, max: 24, step: 1, initial: 12, unit: "px" },
  buttonInset: { label: "Horizontal padding", min: 10, max: 48, step: 1, initial: 24, unit: "px" },
  shade: { label: "Hero image darkness", min: 0, max: 85, step: 1, initial: 47, unit: "%" },
};

export function scaleValue(theme: Theme, key: ScaleKey) {
  const override = theme.scale?.[key];
  if (override !== undefined) return override;
  if (key === "buttonRadius" || key === "imageRadius") return theme.radius;
  if (key === "vertical") return { compact: 56, comfortable: 80, spacious: 112 }[theme.spacing];
  return measures[key].initial;
}

export function isScaleKey(key: string): key is ScaleKey {
  return Object.hasOwn(measures, key);
}

export function validScale(scale: unknown) {
  if (scale === undefined) return true;
  if (!scale || typeof scale !== "object" || Array.isArray(scale)) return false;
  return Object.entries(scale).every(
    ([key, value]) =>
      isScaleKey(key) &&
      typeof value === "number" &&
      value >= measures[key].min &&
      value <= measures[key].max,
  );
}

export function scaleVariables(theme: Theme) {
  const vars: Record<string, string> = {};
  for (const [key, value] of Object.entries(theme.scale ?? {})) {
    if (isScaleKey(key)) vars["--theme-" + key] = value + measures[key].unit;
  }
  return vars;
}

export function resetTheme(defaults: Theme, current: Theme): Theme {
  return {
    ...defaults,
    ...(current.logoUrl ? { logoUrl: current.logoUrl } : {}),
    ...(current.design ? { design: current.design } : {}),
  };
}
