export const galleryLayouts = [
  { id: "grid", label: "Square grid" },
  { id: "masonry", label: "Masonry" },
  { id: "editorial", label: "Editorial" },
  { id: "strip", label: "Filmstrip" },
];

export const photoTitleStyles = [
  { id: "below", label: "Below photo · left aligned" },
  { id: "center", label: "Below photo · centered italic" },
  { id: "above", label: "Above photo" },
  { id: "overlay", label: "Over photo" },
  { id: "hover", label: "Reveal on hover or focus" },
  { id: "viewer", label: "Only when opened" },
];

export function photoTitleStyle(value: string | undefined, boutique: boolean) {
  return (
    photoTitleStyles.find((style) => style.id === value)?.id ?? (boutique ? "viewer" : "overlay")
  );
}
