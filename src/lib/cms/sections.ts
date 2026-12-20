import type { Section, SectionDef, SectionItem, SectionType } from "./types";

export const VARIANTS: Record<SectionType, string[]> = {
  hero: ["overlay", "split", "centered"],
  imageText: ["image-right", "image-left"],
  richText: ["default"],
  stats: ["row"],
  features: ["grid"],
  collection: ["cards", "list", "menu", "people", "logos", "gallery"],
  faq: ["accordion"],
  cta: ["banner", "boxed"],
  contact: ["form-details"],
  banner: ["strip"],
};

export const VARIANT_LABELS: Record<string, string> = {
  overlay: "Full-width background image",
  split: "Split image and text",
  centered: "Centered content",
  "image-right": "Image on the right",
  "image-left": "Image on the left",
  default: "Standard",
  row: "Row of figures",
  grid: "Grid",
  cards: "Cards",
  list: "List",
  menu: "Menu",
  people: "People",
  logos: "Logo wall",
  gallery: "Photo grid",
  accordion: "Accordion",
  banner: "Full-width banner",
  boxed: "Boxed card",
  "form-details": "Form with contact details",
  strip: "Thin strip",
};

function def(
  group: SectionDef["group"],
  id: string,
  name: string,
  type: SectionType,
  description: string,
  props: Record<string, string>,
  source = "",
  items: SectionItem[] = [],
): SectionDef {
  return { id, name, group, type, description, variants: VARIANTS[type], source, props, items };
}

const threeFeatures: SectionItem[] = [
  { title: "First highlight", text: "Describe what makes this special in a sentence or two." },
  { title: "Second highlight", text: "Add another reason visitors should care." },
  { title: "Third highlight", text: "Finish with a detail that builds trust." },
];

export const SECTION_DEFS: SectionDef[] = [
  def("General", "hero-banner", "Hero Banner", "hero", "A large opening section with a headline and call to action.", { variant: "overlay", title: "A clear, welcoming headline", subtitle: "One or two sentences that say who you are and what visitors can do here.", buttonLabel: "Get in touch", buttonHref: "contact" }),
  def("General", "about", "About Section", "imageText", "An introduction beside a photo.", { variant: "image-right", eyebrow: "About us", title: "Our story", body: "Tell visitors where you started, what you believe in and what they can expect from you." }),
  def("General", "rich-text", "Rich Text", "richText", "A block of formatted text.", { title: "Section heading", body: "Write as much as you need here. Use this block for policies, long descriptions or any page that is mostly text." }),
  def("General", "image-text", "Image and Text", "imageText", "A photo with supporting copy.", { variant: "image-left", title: "A closer look", body: "Pair a strong photograph with a short explanation." }),
  def("General", "statistics", "Statistics", "stats", "Key figures in a row.", { title: "" }, "", [{ title: "25+", text: "Years of experience" }, { title: "1,200", text: "People served" }, { title: "98%", text: "Satisfaction" }, { title: "40", text: "Team members" }]),
  def("General", "features-grid", "Features Grid", "features", "Three or more highlights in a grid.", { eyebrow: "Why choose us", title: "What sets us apart" }, "", threeFeatures),
  def("General", "testimonials", "Testimonials", "collection", "Quotes pulled from the Testimonials module.", { variant: "cards", title: "What people say" }, "testimonials"),
  def("General", "faq", "FAQ", "faq", "Questions and answers visitors can expand.", { title: "Frequently asked questions" }, "", [{ title: "How do I get in touch?", text: "Use the contact form or call us during opening hours." }, { title: "Where are you located?", text: "Our address is shown at the bottom of every page." }]),
  def("General", "call-to-action", "Call to Action", "cta", "A focused prompt with one button.", { variant: "banner", title: "Ready to talk?", subtitle: "We reply to every message within one working day.", buttonLabel: "Contact us", buttonHref: "contact" }),
  def("General", "contact-form", "Contact Form", "contact", "An enquiry form beside your contact details.", { title: "Get in touch", subtitle: "Send us a message and we will get back to you.", formSlug: "contact" }),
  def("General", "photo-gallery", "Photo Gallery", "collection", "A grid of photos from the Photo Gallery module.", { variant: "gallery", title: "Gallery" }, "photo-gallery"),
  def("General", "news-grid", "News Grid", "collection", "Latest items from the News module.", { variant: "cards", title: "Latest news", limit: "3" }, "news"),
  def("General", "events-grid", "Events Grid", "collection", "Upcoming events from the Events module.", { variant: "list", title: "Upcoming events", limit: "4" }, "events"),
  def("General", "announcement-banner", "Announcement Banner", "banner", "A thin strip for one important message.", { title: "Add a short announcement here." }),
  def("General", "blog-grid", "Blog Grid", "collection", "Recent articles from the Blog module.", { variant: "cards", title: "From the blog", limit: "3" }, "blog"),

  def("Education", "principals-message", "Principal's Message", "imageText", "A personal welcome from the head of school.", { variant: "image-left", eyebrow: "Principal's message", title: "A warm welcome", body: "Share the school's values and vision in the principal's own words." }),
  def("Education", "faculty-grid", "Faculty Grid", "collection", "Published teachers from the Faculty module.", { variant: "people", title: "Our faculty" }, "faculty"),
  def("Education", "academic-programs", "Academic Programs", "collection", "Programs from the Courses module.", { variant: "cards", title: "Academic programs" }, "courses"),
  def("Education", "admissions-info", "Admissions Information", "collection", "Requirements, deadlines and steps from the Admissions module.", { variant: "list", title: "Admissions information" }, "admissions"),
  def("Education", "admission-cta", "Admission CTA", "cta", "Invite families to apply.", { variant: "boxed", title: "Admissions are open", subtitle: "Applications for the new session are being accepted now.", buttonLabel: "How to apply", buttonHref: "admissions" }),
  def("Education", "academic-achievements", "Academic Achievements", "collection", "Awards from the Achievements module.", { variant: "cards", title: "Achievements" }, "achievements"),
  def("Education", "school-facilities", "School Facilities", "collection", "Labs, library and grounds from the Facilities module.", { variant: "cards", title: "Facilities" }, "facilities"),
  def("Education", "notices-board", "Notices Board", "collection", "The latest official notices.", { variant: "list", title: "Notice board", limit: "4" }, "notices"),
  def("Education", "campus-gallery", "Campus Gallery", "collection", "Campus photos from the gallery.", { variant: "gallery", title: "Campus life" }, "photo-gallery"),

  def("Cafe", "featured-menu", "Featured Menu", "collection", "Menu items with prices from the Digital Menu.", { variant: "menu", title: "From the menu" }, "menu"),
  def("Cafe", "special-offers", "Special Offers", "collection", "Current promotions.", { variant: "cards", title: "This week's offers" }, "offers"),
  def("Cafe", "combo-offers", "Combo Offers", "collection", "Bundles from the Combo Offers module.", { variant: "cards", title: "Combos" }, "combos"),
  def("Cafe", "cafe-ambience", "Cafe Ambience", "collection", "Photos of the space.", { variant: "gallery", title: "Inside the cafe" }, "photo-gallery"),
  def("Cafe", "opening-hours", "Opening Hours", "collection", "Opening times from the Opening Hours module.", { variant: "list", title: "Opening hours" }, "opening-hours"),
  def("Cafe", "food-videos", "Food Video Gallery", "collection", "Videos from the Video Gallery.", { variant: "cards", title: "Watch" }, "video-gallery"),
  def("Cafe", "order-cta", "External Order CTA", "cta", "Send visitors to your delivery partner.", { variant: "banner", title: "Order for delivery", subtitle: "Get your favourites brought to your door.", buttonLabel: "Order online", buttonHref: "contact" }),

  def("Corporate", "services", "Services", "collection", "Services from the Services module.", { variant: "cards", title: "What we do" }, "services"),
  def("Corporate", "team-members", "Team Members", "collection", "People from the Team module.", { variant: "people", title: "Meet the team" }, "team"),
  def("Corporate", "projects", "Projects", "collection", "Recent work from the Projects module.", { variant: "cards", title: "Selected projects" }, "projects"),
  def("Corporate", "case-studies", "Case Studies", "collection", "In-depth stories from Case Studies.", { variant: "cards", title: "Case studies" }, "case-studies"),
  def("Corporate", "client-logos", "Client Logos", "collection", "Names from Clients & Partners.", { variant: "logos", title: "Trusted by" }, "clients"),
  def("Corporate", "company-statistics", "Company Statistics", "stats", "Company figures in a row.", { title: "" }, "", [{ title: "120+", text: "Projects delivered" }, { title: "14", text: "Countries" }, { title: "65", text: "Engineers" }, { title: "9 yrs", text: "In business" }]),
  def("Corporate", "careers", "Careers", "collection", "Open roles from the Careers module.", { variant: "list", title: "Open positions" }, "careers"),
];

export function findSectionDef(defId: string): SectionDef | undefined {
  return SECTION_DEFS.find((d) => d.id === defId);
}

/** Library section that shows a module's entries, if one exists. */
export function sectionDefForModule(moduleId: string): SectionDef | undefined {
  return SECTION_DEFS.find((d) => d.source === moduleId);
}

export function makeSection(
  defId: string,
  id: string,
  props: Record<string, string> = {},
  items?: SectionItem[],
): Section {
  const d = findSectionDef(defId) ?? SECTION_DEFS[0];
  if (!d) throw new Error("Section library is empty");
  const merged: Record<string, string> = { ...d.props, ...props };
  if (d.source && !merged["source"]) merged["source"] = d.source;
  const variant = merged["variant"] ?? d.variants[0] ?? "default";
  const tone = merged["tone"];
  delete merged["variant"];
  delete merged["tone"];
  return {
    id,
    defId: d.id,
    type: d.type,
    variant,
    tone: tone === "muted" || tone === "primary" || tone === "dark" ? tone : "default",
    hidden: false,
    props: merged,
    items: (items ?? d.items).map((i) => ({ ...i })),
  };
}
