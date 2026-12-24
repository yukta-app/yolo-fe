import { lazy, Suspense } from "react";
import { buttonIcons } from "@/lib/cms/button-icons";
import type { Section } from "@/lib/cms/types";

const LucideButtonIcon = lazy(() => import("./LucideButtonIcon"));
export function ButtonContent({
  icon,
  position,
  children,
}: {
  icon: string | undefined;
  position: string | undefined;
  children: string;
}) {
  const Icon = buttonIcons.find((item) => item.id === icon)?.Icon;
  if (!icon || icon === "none") return children;
  const graphic = Icon ? (
    <Icon aria-hidden="true" className="size-4 shrink-0" />
  ) : (
    <span className="size-4 shrink-0">
      <Suspense fallback={null}>
        <LucideButtonIcon name={icon} />
      </Suspense>
    </span>
  );
  return (
    <span className="inline-flex items-center justify-center gap-2">
      {position !== "right" && graphic}
      {children}
      {position === "right" && graphic}
    </span>
  );
}

export function SectionButtonContent({
  section,
  slot,
  children,
}: {
  section: Section;
  slot: string;
  children: string;
}) {
  return (
    <ButtonContent
      icon={section.props["icon." + slot] ?? (slot === "primary" ? "arrow-right" : "none")}
      position={section.props["icon." + slot + ".position"] ?? "right"}
    >
      {children}
    </ButtonContent>
  );
}
