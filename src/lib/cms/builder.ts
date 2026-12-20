import type { Section } from "./types";

export function placeSection(sections: Section[], section: Section, before?: string) {
  if (section.id === before) return sections;
  const rest = sections.filter((item) => item.id !== section.id);
  const index = rest.findIndex((item) => item.id === before);
  rest.splice(index < 0 ? rest.length : index, 0, section);
  return rest;
}
