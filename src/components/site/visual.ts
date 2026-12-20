import type { Section } from "@/lib/cms/types";
import { editorId, sectionStyle, type SectionElement, type VisualTarget } from "@/lib/cms/visual";
import { useSite } from "./context";

export function editorAttributes(editing: boolean | undefined, target: VisualTarget) {
  if (!editing) return {};
  return { "data-editor-id": editorId(target), tabIndex: 0 };
}

export function sectionAttributes(editing: boolean | undefined, section: Section, element: SectionElement) {
  return {
    ...editorAttributes(editing, { scope: "section", id: section.id, element }),
    style: sectionStyle(section, element),
  };
}

export function useSectionElements(section: Section) {
  const { editing } = useSite();
  const image = sectionAttributes(editing, section, { kind: "image" });
  const { width, height, ...imageStyle } = image.style;
  return {
    imageFrame: { width, height },
    framedImage: { ...image, style: imageStyle },
    text: (key: string) => sectionAttributes(editing, section, { kind: "text", key }),
    item: (index: number, key: "title" | "text") => sectionAttributes(editing, section, { kind: "item", index, key }),
    card: (index: number) => sectionAttributes(editing, section, { kind: "card", index }),
    image,
    button: sectionAttributes(editing, section, { kind: "button" }),
  };
}
