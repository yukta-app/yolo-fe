import { Icon } from "@/components/Icon";
import { Switch } from "@/components/ui/switch";
import { MODULE_GROUPS } from "@/lib/cms/modules";
import type { ModuleDef } from "@/lib/cms/types";

/** Switches for every registered content module, grouped by family. */
export function ModuleToggles({
  modules,
  enabled,
  recommended,
  counts,
  onToggle,
}: {
  modules: ModuleDef[];
  enabled: string[];
  recommended: string[];
  counts?: Record<string, number>;
  onToggle: (moduleId: string, on: boolean) => void;
}) {
  return (
    <div className="space-y-7">
      {MODULE_GROUPS.map((group) => {
        const list = modules.filter((m) => m.group === group);
        if (list.length === 0) return null;
        return (
          <div key={group}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{group}</h3>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((m) => {
                const on = enabled.includes(m.id);
                const n = counts?.[m.id] ?? 0;
                return (
                  <label key={m.id} className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-lg border bg-card p-3.5 transition-colors has-[:checked]:border-brand/50 has-[:checked]:bg-brand-soft/40">
                    <span className="flex size-9 items-center justify-center rounded-md bg-muted"><Icon name={m.icon} className="size-4.5" /></span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-x-2 text-sm font-medium">
                        {m.name}
                        {recommended.includes(m.id) ? <span className="rounded-full bg-brand-soft px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-brand">Recommended</span> : null}
                      </span>
                      <span className="block text-xs text-muted-foreground">{m.description}</span>
                      {n > 0 ? <span className="mt-1 block text-xs text-muted-foreground">{n} {n === 1 ? "entry" : "entries"}{on ? "" : " kept while off"}</span> : null}
                    </span>
                    <Switch checked={on} onCheckedChange={(v) => onToggle(m.id, v)} aria-label={`Enable ${m.name}`} />
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
