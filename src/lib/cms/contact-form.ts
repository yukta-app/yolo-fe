import type { FormDef, FormFieldDef, Website } from "./types";

export const contactFields: FormFieldDef[] = [
  { id: "name", label: "Name", type: "text", required: true, options: [] },
  { id: "email", label: "Email", type: "email", required: true, options: [] },
  { id: "phone", label: "Phone number", type: "phone", required: false, options: [] },
  { id: "message", label: "Message", type: "longtext", required: true, options: [] },
];

export function contactForm(site: Pick<Website, "id" | "email">, id: string): FormDef {
  return {
    id,
    siteId: site.id,
    name: "Contact form",
    slug: "contact",
    description: "General contact inquiries",
    fields: structuredClone(contactFields),
    submitLabel: "Send message",
    successMessage: "Thank you. We received your message.",
    notifyEmail: site.email,
    enabled: true,
  };
}
