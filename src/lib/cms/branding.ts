import type { Theme } from "./types";

/** A site's own logo survives changes to template colors and typography. */
export function themeWithLogo(defaults: Theme, current: Theme): Theme {
  return current.logoUrl ? { ...defaults, logoUrl: current.logoUrl } : { ...defaults };
}
