import {
  Award, BadgeCheck, BadgePercent, BedDouble, Box, BriefcaseBusiness, Building2, CalendarDays, CalendarRange,
  CircleHelp, ClipboardList, Clock, Coffee, ConciergeBell, ExternalLink, FileChartColumn, FileDown, FolderKanban,
  Gift, GraduationCap, Handshake, Images, LayoutList, MapPinned, Megaphone, Newspaper, Package, Palette, PanelTop,
  PenLine, Pin, Plane, Quote, Route, School, Sparkles, Stethoscope, Store, Trophy, UserRound, Users,
  UtensilsCrossed, Video, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Award, BadgeCheck, BadgePercent, BedDouble, Box, BriefcaseBusiness, Building2, CalendarDays, CalendarRange,
  CircleHelp, ClipboardList, Clock, Coffee, ConciergeBell, ExternalLink, FileChartColumn, FileDown, FolderKanban,
  Gift, GraduationCap, Handshake, Images, LayoutList, MapPinned, Megaphone, Newspaper, Package, Palette, PanelTop,
  PenLine, Pin, Plane, Quote, Route, School, Sparkles, Stethoscope, Store, Trophy, UserRound, Users,
  UtensilsCrossed, Video,
};

export const ICON_NAMES = Object.keys(ICONS);

/** Icons are chosen by name in data, so they come from this fixed registry. */
export function Icon({ name, className }: { name: string; className?: string }) {
  const Cmp = ICONS[name] ?? Box;
  return <Cmp className={className} />;
}
