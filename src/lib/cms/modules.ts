import { FIELD_TYPES, type CollectionLayout, type FieldDef, type ModuleDef, type ModuleGroup } from "./types";

/** Field spec: "name:Label:type" with a trailing * when required and =a|b options for dropdowns. */
export function parseField(spec: string): FieldDef {
  const [name = "", label = "", rest = "text"] = spec.split(":");
  const required = rest.includes("*");
  const [rawType = "text", rawOptions = ""] = rest.replace("*", "").split("=");
  const type = FIELD_TYPES.find((t) => t === rawType) ?? "text";
  return { name, label, type, required, options: rawOptions ? rawOptions.split("|") : [] };
}

function mod(
  group: ModuleGroup,
  id: string,
  name: string,
  singular: string,
  icon: string,
  layout: CollectionLayout,
  description: string,
  specs: string[],
): ModuleDef {
  return { id, name, singular, group, icon, description, layout, fields: specs.map(parseField) };
}

const post = ["title:Title:text*", "date:Date:date", "image:Cover image:image", "excerpt:Summary:longtext", "body:Content:richtext"];

export const MODULES: ModuleDef[] = [
  mod("Universal", "blog", "Blog", "Article", "PenLine", "cards", "Articles and long-form posts.", [...post, "author:Author:text"]),
  mod("Universal", "news", "News", "News item", "Newspaper", "cards", "Timely updates from the organization.", post),
  mod("Universal", "announcements", "Announcements", "Announcement", "Megaphone", "list", "Short notices shown across the website.", ["title:Title:text*", "date:Date:date", "body:Message:longtext"]),
  mod("Universal", "events", "Events", "Event", "CalendarDays", "list", "Upcoming and past events.", ["title:Event name:text*", "date:Date:date*", "location:Location:text", "image:Image:image", "body:Details:longtext"]),
  mod("Universal", "photo-gallery", "Photo Gallery", "Photo", "Images", "gallery", "Albums of photographs.", ["title:Caption:text*", "image:Photo:image*", "category:Album:text"]),
  mod("Universal", "video-gallery", "Video Gallery", "Video", "Video", "cards", "Embedded videos.", ["title:Title:text*", "url:Video URL:url*", "image:Thumbnail:image", "excerpt:Description:longtext"]),
  mod("Universal", "testimonials", "Testimonials", "Testimonial", "Quote", "cards", "Quotes from customers, parents or clients.", ["title:Name:text*", "role:Role:text", "body:Quote:longtext*"]),
  mod("Universal", "faqs", "FAQs", "Question", "CircleHelp", "list", "Frequently asked questions.", ["title:Question:text*", "body:Answer:longtext*"]),
  mod("Universal", "team", "Team Members", "Team member", "Users", "people", "People behind the organization.", ["title:Name:text*", "role:Role:text*", "image:Photo:image", "body:Bio:longtext", "email:Email:email"]),
  mod("Universal", "documents", "Documents & Downloads", "Document", "FileDown", "list", "Files visitors can download.", ["title:Title:text*", "category:Category:text", "url:File link:url", "body:Description:longtext"]),
  mod("Universal", "banners", "Banners", "Banner", "PanelTop", "list", "Promotional strips and hero banners.", ["title:Headline:text*", "body:Text:longtext", "url:Link:url"]),

  mod("Education", "courses", "Courses & Programs", "Program", "GraduationCap", "cards", "Academic programs on offer.", ["title:Program name:text*", "category:Level:select=Primary|Secondary|Higher Secondary|Undergraduate", "duration:Duration:text", "image:Image:image", "body:Overview:longtext"]),
  mod("Education", "faculty", "Faculty & Teachers", "Faculty member", "UserRound", "people", "Teaching staff profiles.", ["title:Name:text*", "role:Designation:text*", "department:Department:text", "image:Photo:image", "body:Bio:longtext", "email:Email:email"]),
  mod("Education", "departments", "Departments", "Department", "Building2", "cards", "Academic departments.", ["title:Name:text*", "body:About:longtext"]),
  mod("Education", "admissions", "Admission Information", "Admission detail", "ClipboardList", "list", "Requirements, steps and deadlines.", ["title:Title:text*", "date:Deadline:date", "body:Details:longtext*"]),
  mod("Education", "academic-calendar", "Academic Calendar", "Calendar entry", "CalendarRange", "list", "Term dates and holidays.", ["title:Title:text*", "date:Date:date*", "body:Notes:longtext"]),
  mod("Education", "notices", "Notices", "Notice", "Pin", "list", "Official notices for students and parents.", ["title:Title:text*", "date:Date:date*", "category:Category:select=General|Exam|Holiday|Admission", "body:Notice:longtext"]),
  mod("Education", "achievements", "Achievements", "Achievement", "Trophy", "cards", "Awards and results.", ["title:Title:text*", "date:Date:date", "image:Image:image", "body:Description:longtext"]),
  mod("Education", "scholarships", "Scholarships", "Scholarship", "Award", "cards", "Financial aid available.", ["title:Name:text*", "amount:Amount:currency", "body:Eligibility:longtext"]),
  mod("Education", "facilities", "Facilities", "Facility", "School", "cards", "Labs, library, sports and more.", ["title:Name:text*", "image:Image:image", "body:Description:longtext"]),
  mod("Education", "student-life", "Student Life", "Story", "Sparkles", "cards", "Clubs, activities and stories.", post),

  mod("Cafe & Restaurant", "menu", "Digital Menu", "Menu item", "UtensilsCrossed", "menu", "Dishes and drinks with prices.", ["title:Item name:text*", "category:Category:select=Coffee|Tea|Bakery|Brunch|Mains|Desserts|Cold Beverages|Breakfast|Snacks|Main Course|Signature Specials*", "price:Price:currency*", "image:Photo:image", "body:Description:longtext", "vegetarian:Vegetarian:boolean", "unavailable:Unavailable:boolean", "bestseller:Bestseller:boolean"]),
  mod("Cafe & Restaurant", "menu-categories", "Menu Categories", "Category", "LayoutList", "list", "Groups shown on the menu.", ["title:Name:text*", "body:Description:longtext"]),
  mod("Cafe & Restaurant", "offers", "Offers", "Offer", "BadgePercent", "cards", "Promotions and happy hours.", ["title:Title:text*", "date:Valid until:date", "image:Image:image", "body:Details:longtext"]),
  mod("Cafe & Restaurant", "combos", "Combo Offers", "Combo", "Package", "cards", "Bundled items at a set price.", ["title:Combo name:text*", "price:Price:currency*", "image:Image:image", "body:What's included:longtext"]),
  mod("Cafe & Restaurant", "opening-hours", "Opening Hours", "Opening time", "Clock", "list", "When the venue is open.", ["title:Days:text*", "hours:Hours:text*", "body:Note:text"]),
  mod("Cafe & Restaurant", "order-links", "External Order Links", "Order link", "ExternalLink", "list", "Links to delivery partners.", ["title:Partner:text*", "url:Link:url*"]),

  mod("Corporate", "services", "Services", "Service", "BriefcaseBusiness", "cards", "What the company offers.", ["title:Service:text*", "image:Image:image", "body:Description:longtext*"]),
  mod("Corporate", "projects", "Projects", "Project", "FolderKanban", "cards", "Delivered work and portfolio.", ["title:Project:text*", "client:Client:text", "date:Completed:date", "image:Image:image", "body:Summary:longtext"]),
  mod("Corporate", "case-studies", "Case Studies", "Case study", "FileChartColumn", "cards", "In-depth client stories.", [...post, "client:Client:text"]),
  mod("Corporate", "clients", "Clients & Partners", "Client", "Handshake", "logos", "Organizations you work with.", ["title:Name:text*", "url:Website:url"]),
  mod("Corporate", "careers", "Careers", "Job opening", "BadgeCheck", "list", "Open positions.", ["title:Role:text*", "location:Location:text", "category:Type:select=Full-time|Part-time|Contract|Internship", "date:Apply by:date", "body:Description:longtext"]),

  mod("Hospitality", "rooms", "Rooms", "Room", "BedDouble", "cards", "Room types and rates.", ["title:Room:text*", "price:Rate per night:currency", "image:Image:image", "body:Description:longtext"]),
  mod("Hospitality", "amenities", "Amenities", "Amenity", "ConciergeBell", "cards", "Guest facilities.", ["title:Name:text*", "body:Description:longtext"]),
  mod("Hospitality", "packages", "Packages", "Package", "Gift", "cards", "Stay packages.", ["title:Package:text*", "price:Price:currency", "image:Image:image", "body:Details:longtext"]),

  mod("Travel", "destinations", "Destinations", "Destination", "MapPinned", "cards", "Places you travel to.", ["title:Destination:text*", "image:Image:image", "body:About:longtext"]),
  mod("Travel", "travel-packages", "Travel Packages", "Travel package", "Plane", "cards", "Tours with prices and durations.", ["title:Package:text*", "duration:Duration:text", "price:Price:currency", "image:Image:image", "body:Overview:longtext"]),
  mod("Travel", "itineraries", "Tour Itineraries", "Itinerary day", "Route", "list", "Day-by-day plans.", ["title:Day:text*", "body:Plan:longtext*"]),
];

export const MODULE_GROUPS: ModuleGroup[] = ["Universal", "Education", "Cafe & Restaurant", "Corporate", "Hospitality", "Travel", "Custom"];
