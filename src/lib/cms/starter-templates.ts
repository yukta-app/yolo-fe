import type { TemplateDef } from "./types";

export type StarterTemplateId = "golden-hour" | "linen-house" | "laurel-college" | "meridian-campus" | "sunday-coffee" | "nightjar-cafe";

export const STARTER_TEMPLATES = [
  {"id": "golden-hour", "name": "Golden Hour", "category": "Café", "description": "An intimate espresso lounge with a cinematic evening interior and candlelit tones.", "highlights": ["Five editable pages", "Filterable menu", "Gallery lightbox"], "industries": ["cafe"], "kit": {"header": "minimal", "heading": "light", "card": "flat", "align": "center", "footer": "columns"}, "theme": {"primary": "#626B50", "secondary": "#4A3528", "accent": "#D8C7B0", "background": "#F7F3EB", "text": "#252522", "headingFont": "Cormorant Garamond", "bodyFont": "DM Sans", "radius": 2, "buttonStyle": "solid", "spacing": "spacious"}, "demoSiteId": "demo-golden-hour", "active": true},
  {"id": "linen-house", "name": "Linen House", "category": "Café", "description": "A sunlit bakery journal with an arched photograph, soft linen and terracotta accents.", "highlights": ["Five editable pages", "Filterable menu", "Gallery lightbox"], "industries": ["cafe"], "kit": {"header": "minimal", "heading": "light", "card": "flat", "align": "left", "footer": "columns"}, "theme": {"primary": "#8C422F", "secondary": "#442C23", "accent": "#D8C7B0", "background": "#FAF5EB", "text": "#252522", "headingFont": "Cormorant Garamond", "bodyFont": "DM Sans", "radius": 2, "buttonStyle": "solid", "spacing": "spacious"}, "demoSiteId": "demo-linen-house", "active": true},
  {
    id: "laurel-college",
    name: "Laurel College",
    category: "College",
    description: "A collegiate look with burgundy accents, serif type and an admissions-first homepage.",
    highlights: ["Programs", "Admissions", "Campus photography"],
    industries: ["college"],
    kit: { header: "topbar", heading: "serif", card: "bordered", align: "left", footer: "columns" },
    theme: { primary: "#741e3a", secondary: "#291722", accent: "#f5d19a", background: "#fbf6ec", text: "#282122", headingFont: "Playfair Display", bodyFont: "Source Sans 3", radius: 5, buttonStyle: "solid", spacing: "comfortable" },
    demoSiteId: "demo-laurel-college",
    active: true,
  },
  {
    id: "meridian-campus",
    name: "Meridian Campus",
    category: "College",
    description: "A bright, contemporary campus site with cobalt accents, bold typography and a photo-led program directory.",
    highlights: ["Program cards", "Student life", "Campus visits"],
    industries: ["college"],
    kit: { header: "minimal", heading: "display", card: "elevated", align: "left", footer: "columns" },
    theme: { primary: "#2344d4", secondary: "#12235d", accent: "#cde975", background: "#f7f9ff", text: "#141c40", headingFont: "Space Grotesk", bodyFont: "DM Sans", radius: 22, buttonStyle: "pill", spacing: "spacious" },
    demoSiteId: "demo-meridian-campus",
    active: true,
  },
  {
    id: "sunday-coffee",
    name: "Sunday Coffee",
    category: "Café",
    description: "A sunny neighborhood café with cream and terracotta tones, a centered masthead and a bakery counter.",
    highlights: ["Coffee and bakery menu", "Photo gallery", "Opening hours"],
    industries: ["cafe"],
    kit: { header: "centered", heading: "serif", card: "bordered", align: "center", footer: "centered" },
    theme: { primary: "#984329", secondary: "#502b21", accent: "#f4bf72", background: "#fff6e7", text: "#38241d", headingFont: "Fraunces", bodyFont: "DM Sans", radius: 18, buttonStyle: "pill", spacing: "comfortable" },
    demoSiteId: "demo-sunday-coffee",
    active: true,
  },
  {
    id: "nightjar-cafe",
    name: "Nightjar Café",
    category: "Café",
    description: "A moody espresso bar with deep green, warm amber and a full-width interior photograph.",
    highlights: ["Signature drinks", "Menu prices", "Photo gallery"],
    industries: ["cafe"],
    kit: { header: "minimal", heading: "uppercase", card: "bordered", align: "left", footer: "columns" },
    theme: { primary: "#f1ca8f", secondary: "#112421", accent: "#f4cb91", background: "#0c1918", text: "#f8eee0", headingFont: "Oswald", bodyFont: "Manrope", radius: 8, buttonStyle: "solid", spacing: "spacious" },
    demoSiteId: "demo-nightjar-cafe",
    active: true,
  },
] satisfies (TemplateDef & { id: StarterTemplateId })[];

export function isBoutique(id: string) {
  return id === "golden-hour" || id === "linen-house";
}
