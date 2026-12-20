import { makeSection } from "./sections";
import { STARTER_TEMPLATES, type StarterTemplateId } from "./starter-templates";
import type { Entry, ModuleDef, Section, SectionItem, Website } from "./types";

interface Photo {
  url: string;
  alt: string;
}

interface StarterContent {
  headline: string;
  eyebrow: string;
  introduction: string;
  storyTitle: string;
  story: string;
  hero: Photo;
  detail: Photo;
  variant: "overlay" | "split" | "centered";
  orientation: "image-left" | "image-right";
  featured: string;
  hours: string;
  entries: Pick<Entry, "moduleId" | "data">[];
}

function photo(file: string, alt: string): Photo {
  return { url: "/template-photos/" + file + ".webp", alt };
}

function photoProps(image: Photo) {
  return { image: image.url, imageAlt: image.alt };
}

const laurel = {
  campus: photo("laurel-campus", "Students crossing the leafy quadrangle in front of the college"),
  library: photo("laurel-library", "Three students studying together in a sunlit college library"),
};
const meridian = {
  campus: photo("meridian-campus", "Students walking through a modern campus courtyard"),
  studio: photo("meridian-studio", "Students working on a prototype in a design studio"),
};
const sunday = {
  counter: photo("sunday-counter", "Sunlight falling across a neighborhood café and pastry counter"),
  pastry: photo("sunday-pastry", "Buttery croissants and a flat white on a sunlit table"),
};
const nightjar = {
  room: photo("nightjar-room", "A walnut espresso bar lit by amber pendant lights"),
  espresso: photo("nightjar-espresso", "Iced espresso with orange peel beside a ceramic espresso cup"),
};

function program(title: string, body: string, duration: string): StarterContent["entries"][number] {
  return { moduleId: "courses", data: { title, body, duration, category: "Undergraduate" } };
}
function menuItem(title: string, category: string, price: number, body: string, image?: Photo): StarterContent["entries"][number] {
  return { moduleId: "menu", data: { title, category, price, body, ...(image ? { image: image.url } : {}) } };
}
function gallery(...photos: Photo[]): StarterContent["entries"] {
  return photos.map(image => ({ moduleId: "photo-gallery", data: { title: image.alt, image: image.url } }));
}

const content: Record<StarterTemplateId, StarterContent> = {
  "laurel-college": {
    eyebrow: "Undergraduate education",
    headline: "Curiosity belongs here.",
    introduction: "Build a broad foundation, find the questions that matter to you, and learn in a community that takes your ideas seriously.",
    storyTitle: "A campus built for conversation",
    story: "Learning happens in seminars, in the library and around the tables between classes. Make room for new perspectives through close reading, small-group discussion and independent work.",
    hero: laurel.campus,
    detail: laurel.library,
    variant: "overlay",
    orientation: "image-right",
    featured: "Find your program",
    hours: "",
    entries: [
      program("Liberal Arts", "Study literature, history and society through seminars, research and independent writing.", "4 years"),
      program("Business & Economics", "Explore markets, organizations and the decisions that shape them through case studies and applied projects.", "4 years"),
      program("Environmental Studies", "Connect classroom ideas to conservation, policy and fieldwork.", "4 years"),
      { moduleId: "admissions", data: { title: "Prepare your application", body: "Choose a program, gather your academic records and contact the admissions office about current requirements and deadlines." } },
    ],
  },
  "meridian-campus": {
    eyebrow: "Degrees built around real projects",
    headline: "Make something that matters.",
    introduction: "Turn ideas into prototypes, collaborate across disciplines and graduate with work you can show.",
    storyTitle: "A campus that works like a studio",
    story: "Start with a question, test an idea and share what you learn. Campus studios and project teams give you space to work across design, technology and business.",
    hero: meridian.campus,
    detail: meridian.studio,
    variant: "split",
    orientation: "image-left",
    featured: "Your next project starts here",
    hours: "",
    entries: [
      program("Computing & Data", "Build software, explore data and practice turning a problem into a working product.", "4 years"),
      program("Digital Design", "Develop a portfolio through design research, visual communication and prototyping.", "4 years"),
      program("Business & Innovation", "Test ideas, make decisions with evidence and build projects with a team.", "4 years"),
      { moduleId: "admissions", data: { title: "Visit a studio", body: "Ask the admissions team about campus tours, application requirements and portfolio guidance." } },
    ],
  },
  "sunday-coffee": {
    eyebrow: "Coffee shop & bakery",
    headline: "A little good in every morning.",
    introduction: "Fresh pastry, thoughtful coffee and a sunny place to stay awhile.",
    storyTitle: "Baked for slow mornings",
    story: "We bring together buttery pastries, familiar brunch favorites and coffee worth sitting down for. Come by for your usual or try something from the bakery counter.",
    hero: sunday.pastry,
    detail: sunday.counter,
    variant: "centered",
    orientation: "image-left",
    featured: "From the counter",
    hours: "Daily, 8 am–6 pm",
    entries: [
      menuItem("Butter Croissant", "Bakery", 240, "Flaky, golden layers with a soft center.", sunday.pastry),
      menuItem("Flat White", "Coffee", 280, "Espresso and silky steamed milk in a small cup."),
      menuItem("Honey Oat Latte", "Coffee", 340, "Espresso, oat milk and a touch of honey."),
      menuItem("Jam & Ricotta Toast", "Brunch", 420, "Whipped ricotta and seasonal jam on toasted sourdough."),
      { moduleId: "opening-hours", data: { title: "Monday–Sunday", hours: "8 am–6 pm", body: "Coffee and pastries are available throughout the day." } },
      ...gallery(sunday.counter, sunday.pastry),
    ],
  },
  "nightjar-cafe": {
    eyebrow: "Specialty coffee & late hours",
    headline: "Stay for another round.",
    introduction: "Dialed-in espresso, brighter cold drinks and a warm room after the sun goes down.",
    storyTitle: "An espresso bar after dark",
    story: "Our menu moves from crisp espresso in the morning to sparkling coffee and slow pours in the evening. Pull up a seat at the bar and ask what's on brew.",
    hero: nightjar.room,
    detail: nightjar.espresso,
    variant: "overlay",
    orientation: "image-right",
    featured: "Nightjar signatures",
    hours: "Daily, noon–10 pm",
    entries: [
      menuItem("Orange Espresso Tonic", "Coffee", 420, "Espresso, chilled tonic and a curl of orange peel.", nightjar.espresso),
      menuItem("Single Origin Espresso", "Coffee", 250, "A rotating espresso selected for clarity and balance."),
      menuItem("Iced Black Sesame Latte", "Coffee", 390, "A nutty black sesame latte poured over ice."),
      menuItem("Dark Chocolate Tart", "Desserts", 460, "A dark chocolate tart with a crisp cocoa shell."),
      { moduleId: "opening-hours", data: { title: "Monday–Sunday", hours: "Noon–10 pm", body: "The espresso bar serves the full menu into the evening." } },
      ...gallery(nightjar.room, nightjar.espresso),
    ],
  },
};

export function starterFor(templateId: string) {
  const template = STARTER_TEMPLATES.find(item => item.id === templateId);
  return template ? content[template.id] : undefined;
}

function enabled(site: Website, modules: ModuleDef[], id: string) {
  return site.modules.includes(id) && modules.some(module => module.id === id);
}

export function buildStarterEntries(site: Website, modules: ModuleDef[], at: string): Entry[] {
  return (starterFor(site.templateId)?.entries ?? []).flatMap((entry, index): Entry[] => {
    if (!enabled(site, modules, entry.moduleId)) return [];
    return [{ ...entry, id: site.id + "-entry-" + (index + 1), siteId: site.id, status: "published", featured: index < 3, updatedAt: at, data: { ...entry.data } }];
  });
}

interface StarterPage {
  title: string;
  slug: string;
  sections: Section[];
}

export function starterPageContent(site: Website, modules: ModuleDef[]): StarterPage[] | undefined {
  const starter = starterFor(site.templateId);
  if (!starter) return undefined;
  const college = site.industryId === "college";
  const laurel = site.templateId === "laurel-college";
  const sunday = site.templateId === "sunday-coffee";
  const nightjar = site.templateId === "nightjar-cafe";
  const primaryPage = college ? "programs" : "menu";
  const primaryAction = college ? "Explore programs" : "View the menu";
  const makePage = (title: string, slug: string, build: (section: (
    def: string, props?: Record<string, string>, items?: SectionItem[],
  ) => Section) => Section[]): StarterPage => {
    let count = 0;
    return { title, slug, sections: build((def, props, items) => makeSection(def, site.id + "-" + slug + "-s" + ++count, props, items)) };
  };
  const featureProps = (full: boolean): Record<string, string> => ({
    title: starter.featured,
    subtitle: college ? "Explore different areas of study and find a direction that fits." : "Discover a house favorite or start with a classic.",
    ...(full ? {} : { limit: "3", buttonLabel: primaryAction, buttonHref: primaryPage }),
    tone: nightjar ? "dark" : "muted",
    ...(college ? {} : { variant: "menu" }),
  });
  const fallbackFeatureProps = (full: boolean) => ({
    title: starter.featured,
    tone: nightjar ? "dark" : "muted",
    ...(full ? {} : { subtitle: college ? "Explore our areas of study." : "Find your new favorite." }),
  });
  const moduleId = college ? "courses" : "menu";
  const hasFeatured = enabled(site, modules, moduleId);
  const defaultItems = starter.entries.filter(entry => entry.moduleId === moduleId).map(entry => ({
    title: String(entry.data["title"] ?? ""), text: String(entry.data["body"] ?? ""),
  }));
  const storyProps = {
    title: starter.storyTitle, body: site.description || starter.story, variant: starter.orientation, ...photoProps(starter.detail),
  };
  const home = makePage("Home", "home", section => {
    const hero = section("hero-banner", {
      title: starter.headline, eyebrow: starter.eyebrow, subtitle: site.tagline || starter.introduction,
      buttonLabel: primaryAction, buttonHref: primaryPage, variant: starter.variant, tone: "default",
      ...photoProps(starter.hero),
    });
    const story = section("image-text", { ...storyProps, buttonLabel: college ? "Get to know us" : "Visit the café", buttonHref: college ? "about" : "visit" });
    const featured = hasFeatured
      ? section(college ? "academic-programs" : "featured-menu", featureProps(false))
      : section("features-grid", fallbackFeatureProps(false), defaultItems.slice(0, 3));
    const cta = section(college ? "admission-cta" : "call-to-action", {
      title: college ? "Plan a campus visit" : "Come by for a coffee",
      subtitle: college ? "Meet the people, see the spaces and ask about your next step." : "Find our opening hours and get in touch before you visit.",
      buttonLabel: college ? "Admissions information" : "Plan your visit",
      buttonHref: college ? "admissions" : "visit", tone: nightjar ? "dark" : "primary", variant: laurel || sunday ? "boxed" : "banner",
    });
    return [hero, ...(laurel || nightjar ? [featured, story] : [story, featured]), cta];
  });
  const browse = makePage(college ? "Programs" : "Menu", primaryPage, section => [
    hasFeatured
      ? section(college ? "academic-programs" : "featured-menu", featureProps(true))
      : section("features-grid", fallbackFeatureProps(true), defaultItems),
    section("image-text", { ...storyProps, title: college ? "See where you’ll study" : "Made with care", tone: "default" }),
  ]);

  if (college) return [
    home, browse,
    makePage("Admissions", "admissions", section => [
      section("image-text", { ...photoProps(starter.detail), title: "Your application starts here", eyebrow: "Admissions", body: "Explore the programs, ask about entry requirements and arrange a campus visit before you apply.", buttonLabel: "Contact admissions", buttonHref: "contact" }),
      section("features-grid", { title: "How to apply", tone: "muted" }, [
        { title: "Choose a program", text: "Compare the subjects, coursework and opportunities in each program." },
        { title: "Prepare your documents", text: "Ask admissions which academic records and supporting documents to submit." },
        { title: "Talk to our team", text: "Get guidance on application dates, visits and your next step." },
      ]),
      ...(enabled(site, modules, "admissions") ? [section("admissions-info")] : []),
    ]),
    makePage("About", "about", section => [
      section("image-text", { ...storyProps, eyebrow: site.name }),
      section("image-text", { ...photoProps(starter.hero), title: "Explore the campus", body: "Get a feel for the spaces where students study, meet and work together.", variant: "image-right", tone: "muted" }),
    ]),
    makePage("Contact", "contact", section => [section("contact-form", { title: "Talk to our team", subtitle: "Ask a question about programs, campus visits or admissions." })]),
  ];

  return [
    home, browse,
    makePage("Gallery", "gallery", section => [
      section("image-text", storyProps),
      ...(enabled(site, modules, "photo-gallery")
        ? [section("photo-gallery", { title: "Around the café", tone: "muted" })]
        : [section("image-text", { ...photoProps(starter.hero), title: "Around the café", body: starter.introduction })]),
    ]),
    makePage("Visit", "visit", section => [
      section("image-text", { ...photoProps(nightjar ? starter.hero : starter.detail), title: "See you soon", body: "Drop in for coffee or get in touch about a visit.", buttonLabel: "See the menu", buttonHref: "menu", variant: "image-right" }),
      ...(enabled(site, modules, "opening-hours") ? [section("opening-hours", { title: "Opening hours", tone: "muted" })] : []),
      section("contact-form", { title: "Get in touch", subtitle: "Send us a message about your visit or a group booking." }),
    ]),
  ];
}
