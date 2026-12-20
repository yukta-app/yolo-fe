import { buildDefaultPages, navFromPages } from "./factory";
import { IMG } from "./images";
import { INDUSTRIES } from "./industries";
import { MODULES } from "./modules";
import { makeSection } from "./sections";
import { buildStarterEntries, starterFor } from "./starter-content";
import { STARTER_TEMPLATES } from "./starter-templates";
import { TEMPLATES } from "./templates";
import type { CmsState, DomainVerification, Entry, EntryValue, MediaFile, Page, Section, Website } from "./types";

const GVS = "site-gvs";
const UB = "site-ub";
const APEX = "site-apex";

function themeOf(templateId: string) {
  const t = TEMPLATES.find((x) => x.id === templateId) ?? TEMPLATES[0];
  if (!t) throw new Error("No templates registered");
  return { ...t.theme };
}

function site(w: Omit<Website, "theme" | "nav" | "social" | "customDomain"> & { customDomain?: string }): Website {
  const domain = w.customDomain ?? "";
  const domainVerification: DomainVerification | undefined = domain
    ? { token: `yolo-verify-${w.id}`, txtName: `_yolo.${domain.replace(/^www\./, "")}`, status: "unverified", verifiedAt: "" }
    : undefined;
  return {
    ...w,
    customDomain: domain,
    ...(domainVerification ? { domainVerification } : {}),
    theme: themeOf(w.templateId),
    nav: [],
    social: { facebook: `https://facebook.com/${w.slug}`, instagram: `https://instagram.com/${w.slug}`, linkedin: "" },
  };
}

const websites: Website[] = [
  site({ id: GVS, name: "Green Valley School", slug: "greenvalleyschool", industryId: "school", templateId: "academic-classic", status: "published", modules: ["notices", "faculty", "admissions", "events", "photo-gallery", "achievements", "documents"], ownerId: "u-sita", tagline: "Learning with purpose since 1994", description: "Green Valley School is a co-educational day school in Lalitpur offering classes from Nursery to Grade 10, known for strong academics and a caring community.", address: "Dhobighat, Lalitpur 44600, Nepal", phone: "+977 1-5550142", email: "info@greenvalleyschool.example", hours: "Sun–Fri, 9:00 am – 4:00 pm", createdAt: "2026-09-02" }),
  site({ id: UB, name: "Urban Brew Cafe", slug: "urbanbrew", industryId: "cafe", templateId: "cozy-coffee", status: "published", modules: ["menu", "offers", "combos", "announcements", "photo-gallery", "video-gallery", "opening-hours"], ownerId: "u-rohan", tagline: "Small-batch coffee, slow mornings", description: "Urban Brew is a neighbourhood specialty coffee shop in Jhamsikhel roasting Nepali single-origin beans and baking fresh every morning.", address: "Jhamsikhel Road, Lalitpur, Nepal", phone: "+977 980-5550173", email: "hello@urbanbrew.example", hours: "Every day, 7:00 am – 9:00 pm", createdAt: "2026-10-11" }),
  site({ id: APEX, name: "Apex Technologies", slug: "apextech", industryId: "corporate", templateId: "corporate-professional", status: "published", modules: ["services", "projects", "team", "clients", "blog", "careers"], ownerId: "u-anika", tagline: "Software that keeps businesses moving", description: "Apex Technologies builds and runs cloud software for banks, logistics firms and public agencies across South Asia.", address: "Level 5, Trade Tower, Thapathali, Kathmandu", phone: "+977 1-5550198", email: "contact@apextech.example", hours: "Mon–Fri, 9:30 am – 6:00 pm", createdAt: "2026-11-05", customDomain: "www.apextech.example" }),
  site({ id: "site-kmc", name: "Kathmandu Model College", slug: "kathmanducollege", industryId: "college", templateId: "modern-campus", status: "draft", modules: ["courses", "departments", "faculty", "admissions", "news", "events"], ownerId: "u-bikash", tagline: "Where ambition meets opportunity", description: "A higher secondary and undergraduate college in Kathmandu offering science, management and humanities programs.", address: "Bagbazar, Kathmandu", phone: "+977 1-5550111", email: "info@kathmanducollege.example", hours: "Sun–Fri, 6:30 am – 5:00 pm", createdAt: "2026-12-08" }),
  site({ id: "site-trails", name: "Himalayan Trails Travel", slug: "himalayantrails", industryId: "travel", templateId: "premium-editorial", status: "draft", modules: ["destinations", "travel-packages", "itineraries", "photo-gallery", "testimonials"], ownerId: "u-rohan", tagline: "Journeys across the roof of the world", description: "A Kathmandu-based agency planning treks and cultural tours in Nepal, Bhutan and Tibet.", address: "Thamel, Kathmandu", phone: "+977 1-5550164", email: "trips@himalayantrails.example", hours: "Every day, 9:00 am – 7:00 pm", createdAt: "2026-12-14" }),
  site({ id: "site-lake", name: "Lakeside Boutique Hotel", slug: "lakesidehotel", industryId: "hotel", templateId: "modern-dining", status: "suspended", modules: ["rooms", "amenities", "packages", "photo-gallery"], ownerId: "u-bikash", tagline: "Quiet rooms by Phewa Lake", description: "A 24-room boutique hotel on the lakeside in Pokhara.", address: "Lakeside-6, Pokhara", phone: "+977 61-555019", email: "stay@lakesidehotel.example", hours: "Reception open 24 hours", createdAt: "2026-08-21" }),
];

let entryCount = 0;
function e(siteId: string, moduleId: string, data: Record<string, EntryValue>, featured = false, status: Entry["status"] = "published"): Entry {
  entryCount += 1;
  return { id: `e${entryCount}`, siteId, moduleId, status, featured, data, updatedAt: `2026-12-${String(18 - (entryCount % 15)).padStart(2, "0")}` };
}

const entries: Entry[] = [
  // Green Valley School
  e(GVS, "notices", { title: "Winter vacation from 28 December to 12 January", date: "2026-12-18", category: "Holiday", body: "The school will remain closed for winter vacation. Classes resume on Wednesday, 13 January." }, true),
  e(GVS, "notices", { title: "Second term examination routine published", date: "2026-12-14", category: "Exam", body: "Second term examinations for Grades 1–10 begin on 20 December. The full routine is available from class teachers and in Downloads." }),
  e(GVS, "notices", { title: "Parent–teacher meeting for Grades 6–8", date: "2026-12-10", category: "General", body: "Parents are requested to attend on Friday at 1:00 pm in the respective classrooms." }),
  e(GVS, "notices", { title: "Admission forms open for session 2027", date: "2026-12-01", category: "Admission", body: "Forms for Nursery to Grade 9 are available at the front office from 10:00 am to 3:00 pm." }),
  e(GVS, "notices", { title: "Revised bus routes for Bhaisepati", date: "2026-12-16", category: "General", body: "Draft notice awaiting approval from the transport in-charge." }, false, "draft"),
  e(GVS, "faculty", { title: "Sunita Maharjan", role: "Principal", department: "Administration", body: "Leading Green Valley since 2012, with 26 years in school education.", email: "principal@greenvalleyschool.example" }, true),
  e(GVS, "faculty", { title: "Prakash Adhikari", role: "Vice Principal", department: "Mathematics", body: "Teaches secondary mathematics and coordinates examinations.", email: "p.adhikari@greenvalleyschool.example" }),
  e(GVS, "faculty", { title: "Anjali Shrestha", role: "Head of Science", department: "Science", body: "Runs the science lab programme and the annual science fair.", email: "a.shrestha@greenvalleyschool.example" }),
  e(GVS, "faculty", { title: "David Lama", role: "English Teacher", department: "Languages", body: "Leads the debate club and the school magazine.", email: "d.lama@greenvalleyschool.example" }),
  e(GVS, "faculty", { title: "Mina Gurung", role: "Primary Coordinator", department: "Primary", body: "Oversees Grades 1–5 and the reading programme.", email: "m.gurung@greenvalleyschool.example" }),
  e(GVS, "faculty", { title: "Ramesh Khadka", role: "Sports Instructor", department: "Physical Education", body: "Coaches football and athletics teams.", email: "r.khadka@greenvalleyschool.example" }),
  e(GVS, "admissions", { title: "1. Collect and submit the form", date: "2027-01-31", body: "Collect the admission form from the front office or Downloads and submit it with a birth certificate and the previous report card." }),
  e(GVS, "admissions", { title: "2. Entrance assessment", date: "2027-02-07", body: "Students applying for Grade 1 and above sit a short assessment in English, Nepali and Mathematics." }),
  e(GVS, "admissions", { title: "3. Family interview and enrolment", date: "2027-02-20", body: "Selected families meet the principal, then complete enrolment within seven days." }),
  e(GVS, "events", { title: "Annual Sports Day", date: "2027-01-22", location: "School grounds", image: IMG.schoolSports, body: "House competitions in athletics, football and tug of war. Parents are welcome." }, true),
  e(GVS, "events", { title: "Science and Art Exhibition", date: "2027-02-05", location: "Main hall", image: IMG.schoolClassroom, body: "Student projects from Grades 4–10 on display from 10:00 am." }),
  e(GVS, "events", { title: "Saraswati Puja", date: "2027-02-11", location: "School courtyard", body: "A morning of worship and cultural performances." }),
  e(GVS, "photo-gallery", { title: "Main academic block", image: IMG.schoolHero, category: "Campus" }),
  e(GVS, "photo-gallery", { title: "Science laboratory", image: IMG.schoolClassroom, category: "Campus" }),
  e(GVS, "photo-gallery", { title: "Library reading hall", image: IMG.schoolLibrary, category: "Campus" }),
  e(GVS, "photo-gallery", { title: "Sports field", image: IMG.schoolSports, category: "Sports" }),
  e(GVS, "achievements", { title: "100% pass rate in SEE 2026", date: "2026-07-02", image: IMG.schoolLibrary, body: "All 84 students passed, with 31 scoring a GPA above 3.6." }, true),
  e(GVS, "achievements", { title: "Winners, Lalitpur Inter-School Football Cup", date: "2026-11-15", image: IMG.schoolSports, body: "Our under-16 team won the final 2–1." }),
  e(GVS, "achievements", { title: "Best Project, Valley Science Fair", date: "2026-10-09", image: IMG.schoolClassroom, body: "Grade 9 students were recognised for a low-cost water filter." }),
  e(GVS, "documents", { title: "Admission form 2027", category: "Admissions", url: "#", body: "PDF, 2 pages" }),
  e(GVS, "documents", { title: "School prospectus", category: "General", url: "#", body: "PDF, 16 pages" }),
  e(GVS, "documents", { title: "Academic calendar 2083", category: "Academics", url: "#", body: "PDF, 1 page" }),

  // Urban Brew Cafe
  e(UB, "menu", { title: "Flat White", category: "Coffee", price: 320, image: IMG.cafeLatte, body: "Double ristretto with silky steamed milk.", vegetarian: true }, true),
  e(UB, "menu", { title: "Hand-Brewed Pour Over", category: "Coffee", price: 380, image: IMG.cafePourover, body: "Single-origin beans from Nuwakot, brewed to order.", vegetarian: true }, true),
  e(UB, "menu", { title: "Iced Honey Latte", category: "Coffee", price: 360, body: "Espresso, milk and wild Himalayan honey over ice.", vegetarian: true }),
  e(UB, "menu", { title: "Masala Chiya", category: "Tea", price: 180, body: "Black tea simmered with cardamom, ginger and clove.", vegetarian: true }),
  e(UB, "menu", { title: "Butter Croissant", category: "Bakery", price: 240, image: IMG.cafeCroissant, body: "Baked every morning with cultured butter.", vegetarian: true }, true),
  e(UB, "menu", { title: "Cinnamon Roll", category: "Bakery", price: 260, body: "Soft, sticky and finished with cream cheese glaze.", vegetarian: true }),
  e(UB, "menu", { title: "Avocado Sourdough Toast", category: "Brunch", price: 520, image: IMG.cafeToast, body: "Poached egg, chilli flakes and microgreens.", vegetarian: true }, true),
  e(UB, "menu", { title: "Smoked Chicken Sandwich", category: "Brunch", price: 560, body: "House-smoked chicken, pickled onion and mustard mayo on focaccia.", vegetarian: false }),
  e(UB, "offers", { title: "Early Bird: 20% off before 9 am", date: "2027-01-31", image: IMG.cafePourover, body: "Any coffee, every weekday morning." }, true),
  e(UB, "offers", { title: "Bring your own cup, save Rs. 30", date: "2027-03-31", image: IMG.cafeLatte, body: "On every takeaway drink." }),
  e(UB, "combos", { title: "Morning Pair", price: 480, image: IMG.cafeCroissant, body: "Any regular coffee with a butter croissant." }, true),
  e(UB, "combos", { title: "Brunch for Two", price: 1450, image: IMG.cafeToast, body: "Two brunch plates, two coffees and a cinnamon roll to share." }),
  e(UB, "announcements", { title: "New winter menu from 20 December", date: "2026-12-15", body: "Spiced mocha, ginger chiya and a warm apple crumble join the menu." }, true),
  e(UB, "announcements", { title: "Closed on 1 January", date: "2026-12-12", body: "We reopen at 7:00 am on 2 January." }),
  e(UB, "photo-gallery", { title: "The counter", image: IMG.cafeHero, category: "Cafe" }),
  e(UB, "photo-gallery", { title: "Morning bake", image: IMG.cafeCroissant, category: "Food" }),
  e(UB, "photo-gallery", { title: "Pour over bar", image: IMG.cafePourover, category: "Cafe" }),
  e(UB, "photo-gallery", { title: "Weekend brunch", image: IMG.cafeToast, category: "Food" }),
  e(UB, "video-gallery", { title: "How we brew a pour over", url: "https://example.com/videos/pour-over", image: IMG.cafePourover, excerpt: "Two minutes with our head barista." }),
  e(UB, "video-gallery", { title: "Latte art basics", url: "https://example.com/videos/latte-art", image: IMG.cafeLatte, excerpt: "Pouring a rosetta, step by step." }),
  e(UB, "opening-hours", { title: "Sunday – Thursday", hours: "7:00 am – 9:00 pm", body: "" }),
  e(UB, "opening-hours", { title: "Friday", hours: "7:00 am – 10:00 pm", body: "Live acoustic set from 7 pm" }),
  e(UB, "opening-hours", { title: "Saturday", hours: "8:00 am – 10:00 pm", body: "Brunch served until 3 pm" }),

  // Apex Technologies
  e(APEX, "services", { title: "Cloud Migration", body: "Move legacy systems to secure, cost-controlled cloud infrastructure without downtime." }, true),
  e(APEX, "services", { title: "Custom Software Development", body: "Web and mobile products designed around how your teams actually work." }),
  e(APEX, "services", { title: "Data & Analytics", body: "Pipelines, dashboards and forecasting that turn operational data into decisions." }),
  e(APEX, "services", { title: "Cybersecurity", body: "Audits, monitoring and incident response aligned with ISO 27001." }),
  e(APEX, "services", { title: "Managed IT Operations", body: "24/7 monitoring and support with clear response-time commitments." }),
  e(APEX, "services", { title: "Digital Payments Integration", body: "Connect wallets, cards and bank transfers through one reliable gateway." }),
  e(APEX, "projects", { title: "Core banking modernisation", client: "Sagarmatha Bank", date: "2026-08-30", image: IMG.corpProject, body: "Migrated 1.2 million accounts to a cloud-native core over a single weekend." }, true),
  e(APEX, "projects", { title: "Fleet tracking platform", client: "TransNepal Logistics", date: "2026-05-18", image: IMG.corpHero, body: "Real-time visibility for 900 vehicles, cutting idle time by 18%." }),
  e(APEX, "projects", { title: "Citizen services portal", client: "Bagmati Province", date: "2025-12-04", image: IMG.corpTeam, body: "Forty public services online with digital payments and status tracking." }),
  e(APEX, "team", { title: "Anika Rao", role: "Chief Executive Officer", body: "Founded Apex in 2017 after a decade building payment systems.", email: "anika@apextech.example" }, true),
  e(APEX, "team", { title: "Samuel Okoye", role: "Chief Technology Officer", body: "Leads engineering and platform architecture.", email: "samuel@apextech.example" }),
  e(APEX, "team", { title: "Pooja Thapa", role: "Head of Delivery", body: "Keeps 20+ concurrent projects on time and on budget.", email: "pooja@apextech.example" }),
  e(APEX, "team", { title: "Liam Carter", role: "Head of Security", body: "Runs security operations and compliance.", email: "liam@apextech.example" }),
  ...["Sagarmatha Bank", "TransNepal Logistics", "Bagmati Province", "Everest Insurance", "Nabil Retail", "Kantipur Health"].map((title) => e(APEX, "clients", { title, url: "#" })),
  e(APEX, "blog", { title: "What a zero-downtime migration really takes", date: "2026-12-09", author: "Samuel Okoye", image: IMG.corpProject, excerpt: "Lessons from moving a bank's core system without closing a single branch.", body: "" }, true),
  e(APEX, "blog", { title: "Five dashboards every operations team needs", date: "2026-11-21", author: "Pooja Thapa", image: IMG.corpTeam, excerpt: "The metrics that predict problems before customers notice them.", body: "" }),
  e(APEX, "blog", { title: "Preparing for an ISO 27001 audit", date: "2026-10-30", author: "Liam Carter", image: IMG.corpHero, excerpt: "A practical checklist for mid-sized companies.", body: "" }),
  e(APEX, "careers", { title: "Senior Backend Engineer", location: "Kathmandu", category: "Full-time", date: "2027-01-15", body: "Go or Java, distributed systems, five or more years of experience." }),
  e(APEX, "careers", { title: "Product Designer", location: "Kathmandu / Remote", category: "Full-time", date: "2027-01-20", body: "Design clear interfaces for complex enterprise workflows." }),
  e(APEX, "careers", { title: "QA Automation Intern", location: "Kathmandu", category: "Internship", date: "2027-01-10", body: "Six-month paid internship with mentoring from senior engineers." }),
];

function pg(siteId: string, n: number, title: string, slug: string, sections: Section[], status: Page["status"] = "published"): Page {
  const w = websites.find((x) => x.id === siteId);
  const name = w?.name ?? "";
  return { id: `${siteId}-p${n}`, siteId, title, slug, status, seoTitle: slug === "home" ? `${name} — ${w?.tagline ?? ""}` : `${title} | ${name}`, seoDescription: w?.description ?? "", sections, updatedAt: "2026-12-17" };
}
const s = (siteId: string, p: number, i: number) => `${siteId}-p${p}-s${i}`;

const pages: Page[] = [
  // Green Valley School
  pg(GVS, 1, "Home", "home", [
    makeSection("announcement-banner", s(GVS, 1, 0), { title: "Admissions for session 2027 are open — forms available until 31 January." }),
    makeSection("hero-banner", s(GVS, 1, 1), { variant: "overlay", eyebrow: "Nursery to Grade 10", title: "A school where every child is known, challenged and cared for", subtitle: "Thirty-two years of strong academics, small classes and a campus full of green space in the heart of Lalitpur.", buttonLabel: "Admissions 2027", buttonHref: "admissions", image: IMG.schoolHero }),
    makeSection("statistics", s(GVS, 1, 2), {}, [{ title: "1994", text: "Established" }, { title: "860", text: "Students" }, { title: "64", text: "Teachers" }, { title: "100%", text: "SEE pass rate" }]),
    makeSection("principals-message", s(GVS, 1, 3), { title: "Education is a partnership between school and home", body: "At Green Valley we believe children learn best when they feel safe, curious and respected. Our teachers know every student by name, and our doors are always open to parents. I invite you to visit, walk through our classrooms and see the school at work.\n\n— Sunita Maharjan, Principal", image: IMG.schoolLibrary }),
    makeSection("notices-board", s(GVS, 1, 4), { tone: "muted", limit: "4", buttonLabel: "All notices", buttonHref: "notices" }),
    makeSection("events-grid", s(GVS, 1, 5), { limit: "3" }),
    makeSection("academic-achievements", s(GVS, 1, 6), { tone: "muted", title: "Recent achievements" }),
    makeSection("admission-cta", s(GVS, 1, 7), { tone: "primary" }),
  ]),
  pg(GVS, 2, "About Us", "about", [
    makeSection("rich-text", s(GVS, 2, 1), { title: "About Green Valley School", body: "Founded in 1994 by a group of educators, Green Valley School began with 40 students in a rented house in Dhobighat. Today 860 students study on our own two-acre campus.\n\nWe follow the national curriculum enriched with project work, reading programmes, sport and the arts. Classes are limited to 28 students so teachers can give each child real attention." }),
    makeSection("features-grid", s(GVS, 2, 2), { tone: "muted", eyebrow: "Our values", title: "What guides us" }, [{ title: "Curiosity", text: "We reward good questions as much as right answers." }, { title: "Integrity", text: "Honesty and responsibility are taught by example." }, { title: "Community", text: "Parents, students and teachers work as one team." }]),
    makeSection("campus-gallery", s(GVS, 2, 3), { title: "Our campus" }),
  ]),
  pg(GVS, 3, "Admissions", "admissions", [
    makeSection("hero-banner", s(GVS, 3, 1), { variant: "split", eyebrow: "Session 2027", title: "Join Green Valley", subtitle: "Applications are open for Nursery to Grade 9. Seats are limited in each class.", buttonLabel: "Ask a question", buttonHref: "contact", image: IMG.schoolClassroom }),
    makeSection("rich-text", s(GVS, 3, 2), { title: "How to apply", body: "Admission follows three steps. Dates for the coming session are listed below." }),
    makeSection("notices-board", s(GVS, 3, 3), { title: "", source: "admissions", limit: "" }),
    makeSection("faq", s(GVS, 3, 4), { tone: "muted", title: "Admission questions" }, [{ title: "What is the age requirement for Nursery?", text: "Children should be three years old by mid-April of the admission year." }, { title: "Is school transport available?", text: "Yes. Buses cover most of Lalitpur and southern Kathmandu." }, { title: "Do you offer scholarships?", text: "Merit and need-based scholarships are awarded each year from Grade 6." }]),
  ]),
  pg(GVS, 4, "Faculty", "faculty", [makeSection("faculty-grid", s(GVS, 4, 1), { title: "Our teachers", subtitle: "Experienced, qualified and committed to every learner." })]),
  pg(GVS, 5, "Notices", "notices", [makeSection("notices-board", s(GVS, 5, 1), { limit: "" }), makeSection("events-grid", s(GVS, 5, 2), { tone: "muted", limit: "" })]),
  pg(GVS, 6, "Gallery", "gallery", [makeSection("campus-gallery", s(GVS, 6, 1), { title: "Photo gallery" })]),
  pg(GVS, 7, "Contact", "contact", [makeSection("contact-form", s(GVS, 7, 1), { title: "Contact the school", subtitle: "The front office is open Sunday to Friday, 9:00 am to 4:00 pm." })]),
  pg(GVS, 8, "Alumni", "alumni", [makeSection("rich-text", s(GVS, 8, 1), { title: "Alumni", body: "This page is still being written." })], "draft"),

  // Urban Brew Cafe
  pg(UB, 1, "Home", "home", [
    makeSection("hero-banner", s(UB, 1, 1), { variant: "overlay", eyebrow: "Specialty coffee · Jhamsikhel", title: "Small-batch coffee and slow mornings", subtitle: "Nepali single-origin beans roasted in-house, bread and pastries baked before sunrise.", buttonLabel: "See the menu", buttonHref: "menu", image: IMG.cafeHero }),
    makeSection("about", s(UB, 1, 2), { eyebrow: "Our story", title: "Roasted two doors down", body: "We started Urban Brew in 2019 with one grinder and a second-hand roaster. We still buy directly from four farming families in Nuwakot and Gulmi, roast every Tuesday and serve it within the week.", image: IMG.cafePourover, buttonLabel: "Visit us", buttonHref: "contact" }),
    makeSection("featured-menu", s(UB, 1, 3), { tone: "muted", title: "House favourites", subtitle: "A few things our regulars order again and again.", featuredOnly: "yes", buttonLabel: "Full menu", buttonHref: "menu" }),
    makeSection("special-offers", s(UB, 1, 4), { title: "Offers" }),
    makeSection("combo-offers", s(UB, 1, 5), { tone: "muted" }),
    makeSection("cafe-ambience", s(UB, 1, 6), {}),
    makeSection("opening-hours", s(UB, 1, 7), { tone: "dark" }),
  ]),
  pg(UB, 2, "Our Menu", "menu", [
    makeSection("rich-text", s(UB, 2, 1), { title: "The menu", body: "Everything is made to order. Prices are in Nepali rupees and include VAT." }),
    makeSection("featured-menu", s(UB, 2, 2), { title: "", limit: "" }),
    makeSection("combo-offers", s(UB, 2, 3), { tone: "muted" }),
  ]),
  pg(UB, 3, "Gallery", "gallery", [makeSection("cafe-ambience", s(UB, 3, 1), { title: "Gallery" }), makeSection("food-videos", s(UB, 3, 2), { tone: "muted" })]),
  pg(UB, 4, "News", "news", [makeSection("events-grid", s(UB, 4, 1), { title: "Announcements", source: "announcements", limit: "" })]),
  pg(UB, 5, "Contact", "contact", [makeSection("contact-form", s(UB, 5, 1), { title: "Find us", subtitle: "Walk in any day, or send a note about events and bulk orders." }), makeSection("opening-hours", s(UB, 5, 2), { tone: "muted" })]),

  // Apex Technologies
  pg(APEX, 1, "Home", "home", [
    makeSection("hero-banner", s(APEX, 1, 1), { variant: "split", eyebrow: "Enterprise software partner", title: "Software that keeps businesses moving", subtitle: "We design, build and run the systems behind banks, logistics networks and public services across South Asia.", buttonLabel: "Talk to our team", buttonHref: "contact", image: IMG.corpHero }),
    makeSection("client-logos", s(APEX, 1, 2), { tone: "muted", title: "Trusted by teams at" }),
    makeSection("services", s(APEX, 1, 3), { eyebrow: "Services", title: "What we do", subtitle: "One accountable team from strategy to round-the-clock operations.", buttonLabel: "All services", buttonHref: "services" }),
    makeSection("company-statistics", s(APEX, 1, 4), { tone: "dark" }),
    makeSection("projects", s(APEX, 1, 5), { eyebrow: "Work", title: "Selected projects" }),
    makeSection("blog-grid", s(APEX, 1, 6), { tone: "muted", title: "Insights" }),
    makeSection("call-to-action", s(APEX, 1, 7), { tone: "primary", title: "Have a system that needs rescuing?", subtitle: "Tell us where it hurts. We will reply within one working day.", buttonLabel: "Start a conversation", buttonHref: "contact" }),
  ]),
  pg(APEX, 2, "About", "about", [
    makeSection("about", s(APEX, 2, 1), { eyebrow: "About Apex", title: "Engineers who stay for the long run", body: "Apex Technologies was founded in 2017 by engineers from the payments industry. We are now 65 people in Kathmandu, and most of our clients have worked with us for more than four years.", image: IMG.corpTeam }),
    makeSection("team-members", s(APEX, 2, 2), { tone: "muted", title: "Leadership" }),
  ]),
  pg(APEX, 3, "Services", "services", [makeSection("services", s(APEX, 3, 1), { title: "Services", subtitle: "Engagements range from two-week audits to multi-year partnerships." }), makeSection("call-to-action", s(APEX, 3, 2), { variant: "boxed", tone: "muted" })]),
  pg(APEX, 4, "Projects", "projects", [makeSection("projects", s(APEX, 4, 1), { title: "Projects" })]),
  pg(APEX, 5, "Careers", "careers", [makeSection("rich-text", s(APEX, 5, 1), { title: "Work with us", body: "We hire carefully and invest in people. Every role includes health cover, a learning budget and flexible hours." }), makeSection("careers", s(APEX, 5, 2), {})]),
  pg(APEX, 6, "Contact", "contact", [makeSection("contact-form", s(APEX, 6, 1), { title: "Talk to our team" })]),
];

for (const template of STARTER_TEMPLATES) {
  const starter = starterFor(template.id);
  const industry = INDUSTRIES.find(item => template.industries.includes(item.id));
  if (!starter || !industry) continue;
  const demo = site({
    id: template.demoSiteId, name: template.name, slug: template.id, industryId: industry.id,
    templateId: template.id, status: "published", modules: industry.modules,
    ownerId: "u-admin", tagline: "", description: "",
    address: "", phone: "", email: "", hours: starter.hours, createdAt: "2026-12-20",
  });
  websites.push(demo);
  entries.push(...buildStarterEntries(demo, MODULES, demo.createdAt));
}

for (const w of websites) {
  if (!pages.some((p) => p.siteId === w.id)) pages.push(...buildDefaultPages(w, MODULES, w.createdAt));
  w.nav = navFromPages(pages.filter((p) => p.siteId === w.id && p.status === "published"));
}

function media(siteId: string, entriesFor: Entry[]): MediaFile[] {
  const seen = new Set<string>();
  const out: MediaFile[] = [];
  for (const en of entriesFor) {
    const url = en.data["image"];
    if (en.siteId !== siteId || typeof url !== "string" || !url || seen.has(url)) continue;
    seen.add(url);
    const name = url.split("/").pop() ?? "image.jpg";
    out.push({ id: `m-${siteId}-${out.length + 1}`, siteId, name, url, kind: "image", folder: "Photos", alt: String(en.data["title"] ?? ""), size: `${420 + out.length * 37} KB` });
  }
  out.push({ id: `m-${siteId}-doc`, siteId, name: "brochure-2027.pdf", url: "", kind: "document", folder: "Documents", alt: "", size: "1.8 MB" });
  return out;
}

export const SEED: CmsState = {
  websites,
  pages,
  entries,
  modules: MODULES,
  industries: INDUSTRIES,
  templates: TEMPLATES,
  users: [
    { id: "u-admin", name: "Platform Admin", email: "admin@yolo.example", role: "Super Admin", siteIds: [], status: "Active" },
    { id: "u-sita", name: "Sita Maharjan", email: "sita@greenvalleyschool.example", role: "Website Owner", siteIds: [GVS], status: "Active" },
    { id: "u-rohan", name: "Rohan Shakya", email: "rohan@urbanbrew.example", role: "Website Owner", siteIds: [UB, "site-trails"], status: "Active" },
    { id: "u-anika", name: "Anika Rao", email: "anika@apextech.example", role: "Website Owner", siteIds: [APEX], status: "Active" },
    { id: "u-bikash", name: "Bikash Karki", email: "bikash@kathmanducollege.example", role: "Website Owner", siteIds: ["site-kmc", "site-lake"], status: "Active" },
    { id: "u-david", name: "David Lama", email: "d.lama@greenvalleyschool.example", role: "Editor", siteIds: [GVS], status: "Active" },
    { id: "u-pooja", name: "Pooja Thapa", email: "pooja@apextech.example", role: "Editor", siteIds: [APEX], status: "Active" },
    { id: "u-nima", name: "Nima Sherpa", email: "nima@urbanbrew.example", role: "Viewer", siteIds: [UB], status: "Invited" },
  ],
  activity: [
    { id: "a1", actor: "Sita Maharjan", action: "published the notice", target: "Winter vacation from 28 December to 12 January", at: "2026-12-18 14:20" },
    { id: "a2", actor: "Rohan Shakya", action: "updated the page", target: "Urban Brew Cafe · Our Menu", at: "2026-12-18 11:05" },
    { id: "a3", actor: "Platform Admin", action: "created the website", target: "Himalayan Trails Travel", at: "2026-12-14 16:42" },
    { id: "a4", actor: "Pooja Thapa", action: "published the article", target: "What a zero-downtime migration really takes", at: "2026-12-09 09:30" },
    { id: "a5", actor: "Platform Admin", action: "created the website", target: "Kathmandu Model College", at: "2026-12-08 10:12" },
    { id: "a6", actor: "Platform Admin", action: "suspended the website", target: "Lakeside Boutique Hotel", at: "2026-12-03 17:48" },
    { id: "a7", actor: "Anika Rao", action: "changed the theme of", target: "Apex Technologies", at: "2026-11-28 13:15" },
  ],
  media: [...media(GVS, entries), ...media(UB, entries), ...media(APEX, entries)],
  inquiries: [
    { id: "q1", siteId: GVS, formId: "contact", form: "Admission Inquiry", name: "Rajesh Bhandari", email: "rajesh.b@example.com", message: "Is there a seat available in Grade 4 for the 2027 session?", data: { name: "Rajesh Bhandari", email: "rajesh.b@example.com", message: "Is there a seat available in Grade 4 for the 2027 session?" }, at: "2026-12-18" },
    { id: "q2", siteId: GVS, formId: "contact", form: "Contact Form", name: "Kabita Rai", email: "kabita.rai@example.com", message: "Please share the bus route for Sanepa.", data: { name: "Kabita Rai", email: "kabita.rai@example.com", message: "Please share the bus route for Sanepa." }, at: "2026-12-16" },
    { id: "q3", siteId: UB, formId: "contact", form: "Contact Form", name: "Maya Pradhan", email: "maya.p@example.com", message: "Do you take bookings for a birthday of 15 people on a Saturday?", data: { name: "Maya Pradhan", email: "maya.p@example.com", message: "Do you take bookings for a birthday of 15 people on a Saturday?" }, at: "2026-12-17" },
    { id: "q4", siteId: APEX, formId: "contact", form: "General Inquiry", name: "Deepak Joshi", email: "deepak@everestinsurance.example", message: "We are looking for a partner to audit our claims platform.", data: { name: "Deepak Joshi", email: "deepak@everestinsurance.example", message: "We are looking for a partner to audit our claims platform." }, at: "2026-12-15" },
    { id: "q5", siteId: APEX, formId: "contact", form: "Job Application", name: "Sara Tamang", email: "sara.tamang@example.com", message: "Applying for Product Designer. Portfolio link attached.", data: { name: "Sara Tamang", email: "sara.tamang@example.com", message: "Applying for Product Designer. Portfolio link attached." }, at: "2026-12-12" },
  ],
  forms: [
    { id: "form-gvs-contact", siteId: GVS, name: "Contact Form", slug: "contact", description: "General contact form", fields: [{id:"f1",label:"Name",type:"text",required:true,options:[]},{id:"f2",label:"Email",type:"email",required:true,options:[]},{id:"f3",label:"Message",type:"longtext",required:true,options:[]}], submitLabel:"Send message", successMessage:"Thank you, we will get back to you.", notifyEmail:"info@greenvalleyschool.example", enabled:true },
    { id: "form-ub-contact", siteId: UB, name: "Contact Form", slug: "contact", description: "General contact form", fields: [{id:"f1",label:"Name",type:"text",required:true,options:[]},{id:"f2",label:"Email",type:"email",required:true,options:[]},{id:"f3",label:"Message",type:"longtext",required:true,options:[]}], submitLabel:"Send message", successMessage:"Thank you, we will get back to you.", notifyEmail:"hello@urbanbrew.example", enabled:true },
    { id: "form-apex-contact", siteId: APEX, name: "Contact Form", slug: "contact", description: "General contact form", fields: [{id:"f1",label:"Name",type:"text",required:true,options:[]},{id:"f2",label:"Email",type:"email",required:true,options:[]},{id:"f3",label:"Message",type:"longtext",required:true,options:[]}], submitLabel:"Send message", successMessage:"Thank you, we will get back to you.", notifyEmail:"contact@apextech.example", enabled:true },
  ],
  pageRevisions: [],
};
