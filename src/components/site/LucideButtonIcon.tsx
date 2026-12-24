import { DynamicIcon, dynamicIconImports, type IconName } from "lucide-react/dynamic";

function isIcon(name: string): name is IconName {
  return Object.hasOwn(dynamicIconImports, name);
}
export default function LucideButtonIcon({ name }: { name: string }) {
  return isIcon(name) ? (
    <DynamicIcon key={name} name={name} aria-hidden="true" className="size-4 shrink-0" />
  ) : null;
}
