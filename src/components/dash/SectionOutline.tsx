import { Eye, EyeOff, GripVertical, Layers3, Plus, Search, X } from "lucide-react";
import { useState, type DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { findSectionDef } from "@/lib/cms/sections";
import type { Section } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

interface OutlineProps {
  sections: Section[];
  selectedId: string | undefined;
  library: { key: string; name: string; build: () => Section }[];
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
  onInsert: (section: Section) => void;
  onDrop: (event: DragEvent, id: string) => void;
}

export function SectionOutline({
  sections,
  selectedId,
  library,
  onSelect,
  onToggle,
  onInsert,
  onDrop,
}: OutlineProps) {
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState("");
  const matches = library.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const hidden = sections.filter((section) => section.hidden).length;
  return (
    <aside
      data-visual-controls
      aria-label="Page sections"
      className="min-w-0 self-start rounded-xl border bg-card shadow-soft"
    >
      <div className="border-b p-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Layers3 className="size-4 text-brand" />
          Sections
        </h2>
        <p aria-live="polite" className="mt-1 text-xs text-muted-foreground">
          {sections.length - hidden} visible · {hidden} hidden
        </p>
      </div>
      <ol className="space-y-1 p-2">
        {sections.map((section, index) => {
          const type = findSectionDef(section.defId)?.name ?? section.type;
          const name = section.props["title"]?.trim() || type;
          const action = (section.hidden ? "Show " : "Hide ") + name;
          const active = selectedId === section.id;
          return (
            <li
              key={section.id}
              className={cn(
                "flex items-center gap-1 rounded-lg border border-transparent pr-1 transition-colors hover:bg-muted",
                active && "border-brand/25 bg-brand-soft hover:bg-brand-soft",
              )}
            >
              <button
                type="button"
                draggable
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => onDrop(event, section.id)}
                onDragStart={(event) =>
                  event.dataTransfer.setData("application/x-yolo-section", section.id)
                }
                onClick={() => onSelect(section.id)}
                aria-current={active ? "true" : undefined}
                title={name}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-lg py-3 pl-1.5 text-left focus-visible:ring-2 focus-visible:ring-ring"
              >
                <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground" />
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block truncate text-sm font-medium",
                      active && "text-brand",
                      section.hidden && "text-muted-foreground",
                    )}
                  >
                    {name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    {section.hidden ? "Hidden" : String(index + 1).padStart(2, "0")} · {type}
                  </span>
                </span>
              </button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={action}
                title={action}
                onClick={() => onToggle(section.id)}
                className={cn(
                  "shrink-0 text-muted-foreground hover:text-foreground max-xl:size-11",
                  section.hidden && "bg-muted text-foreground",
                )}
              >
                {section.hidden ? <EyeOff /> : <Eye />}
              </Button>
            </li>
          );
        })}
      </ol>
      {!sections.length ? (
        <p className="px-4 pb-4 text-sm text-muted-foreground">
          Add your first section to start building this page.
        </p>
      ) : null}
      <div className="border-t p-3">
        <Button
          className="w-full"
          variant={adding ? "secondary" : "outline"}
          aria-expanded={adding}
          onClick={() => setAdding(!adding)}
        >
          {adding ? (
            <>
              <X />
              Close library
            </>
          ) : (
            <>
              <Plus />
              Add section
            </>
          )}
        </Button>
        {adding ? (
          <div className="mt-3 space-y-2">
            <div className="relative">
              <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
              <Input
                aria-label="Search sections"
                type="search"
                placeholder="Search sections"
                className="pl-9"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="max-h-72 overflow-y-auto">
              {matches.map((item) => (
                <button
                  key={item.key}
                  draggable
                  onDragStart={(event) =>
                    event.dataTransfer.setData("application/x-yolo-block", item.key)
                  }
                  type="button"
                  onClick={() => {
                    onInsert(item.build());
                    setAdding(false);
                    setQuery("");
                  }}
                  className="flex w-full items-center gap-2 rounded-md p-2 text-left text-sm hover:bg-accent"
                >
                  <Plus className="size-4 shrink-0 text-muted-foreground" />
                  {item.name}
                </button>
              ))}
              {!matches.length ? (
                <p className="p-2 text-sm text-muted-foreground">
                  No matching sections. Try another name.
                </p>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Drag to reorder. Use the eye to hide a section without deleting it.
          </p>
        )}
      </div>
    </aside>
  );
}
