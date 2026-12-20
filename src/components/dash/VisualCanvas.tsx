import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { editorId, parseEditorId, type VisualTarget } from "@/lib/cms/visual";

const TARGET = "[data-editor-id]";
const CONTROLS = "[data-visual-controls], [data-radix-popper-content-wrapper], [role=dialog]";

interface Anchor {
  left: number;
  top: number;
  width: number;
  toolbarTop: number;
}

export function VisualCanvas({ children, enabled, selected, select, label, inline, focusProperties, parent }: {
  children: ReactNode;
  enabled: boolean;
  selected: VisualTarget | null;
  select: (target: VisualTarget | null, parentId?: string) => void;
  label: string;
  inline: { value: string; change: (value: string) => void; multiline: boolean } | undefined;
  focusProperties: () => void;
  parent: (() => void) | undefined;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [clicked, setClicked] = useState<Element | null>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const [editingId, setEditingId] = useState("");
  const id = selected ? editorId(selected) : "";
  const canType = Boolean(inline);
  const hasParent = Boolean(parent);
  const typing = Boolean(canType && id && id === editingId);

  useEffect(() => {
    const canvas = root.current;
    if (!enabled || !canvas) return;
    let hovered: Element | null = null;
    const hover = (target: Element | null) => {
      if (target === hovered) return;
      hovered?.removeAttribute("data-editor-hovered");
      target?.setAttribute("data-editor-hovered", "");
      hovered = target;
    };
    const point = (event: PointerEvent) => {
      hover(event.target instanceof Element ? event.target.closest(TARGET) : null);
    };
    const leave = () => hover(null);
    const choose = (target: Element | null) => {
      setClicked(target);
      setEditingId("");
      const parentId = target?.closest<HTMLElement>("[data-section-id]")?.dataset["sectionId"];
      select(parseEditorId(target?.getAttribute("data-editor-id") ?? undefined), parentId);
    };
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest(TARGET);
      if (!target && event.target.closest("[data-editor-disclosure]")) return;
      event.preventDefault();
      event.stopPropagation();
      choose(target);
    };
    const outside = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || canvas.contains(target) || target.closest(CONTROLS)) return;
      choose(null);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && id && !event.defaultPrevented) {
        choose(null);
        return;
      }
      if (!(event.target instanceof Element) || !canvas.contains(event.target)) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      const target = event.target.closest(TARGET);
      if (!target && event.target.closest("[data-editor-disclosure]")) return;
      event.preventDefault();
      event.stopPropagation();
      choose(target);
      if (event.key === "Enter" && canType && target?.getAttribute("data-editor-id") === id) setEditingId(id);
    };
    const cancel = (event: Event) => event.preventDefault();
    canvas.addEventListener("pointermove", point);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("click", click, true);
    canvas.addEventListener("auxclick", cancel, true);
    canvas.addEventListener("submit", cancel, true);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    return () => {
      leave();
      canvas.removeEventListener("pointermove", point);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("click", click, true);
      canvas.removeEventListener("auxclick", cancel, true);
      canvas.removeEventListener("submit", cancel, true);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key);
    };
  }, [enabled, id, canType, select]);

  useEffect(() => {
    const canvas = root.current;
    if (!enabled || !canvas || !id) {
      setAnchor(null);
      return;
    }
    const scrollFrame = canvas.closest("[data-builder-scroll]");
    let marked: Element | undefined;
    const visible = (element: Element) => element.getAttribute("data-editor-id") === id && element.getClientRects().length > 0;
    const update = () => {
      const node = clicked && canvas.contains(clicked) && visible(clicked)
        ? clicked
        : Array.from(canvas.querySelectorAll(TARGET)).find(visible);
      if (marked !== node) {
        marked?.removeAttribute("data-editor-selected");
        if (marked) resize.unobserve(marked);
        node?.setAttribute("data-editor-selected", "");
        if (node) resize.observe(node);
        marked = node;
      }
      const rect = node?.getBoundingClientRect();
      const bounds = scrollFrame?.getBoundingClientRect();
      if (!rect || !bounds || rect.bottom < Math.max(bounds.top, 0) || rect.top > Math.min(bounds.bottom, window.innerHeight)) {
        if (!typing) setAnchor(null);
        return;
      }
      const left = Math.max(bounds.left + 8, rect.left);
      const width = Math.max(120, Math.min(rect.width, bounds.right - left - 8));
      const top = Math.max(bounds.top + 4, rect.top);
      const toolbarWidth = hasParent ? 235 : 160;
      const next = {
        left: Math.max(8, Math.min(left, window.innerWidth - toolbarWidth - 8)),
        top: Math.min(top, window.innerHeight - 90),
        width: Math.min(width, window.innerWidth - 16),
        toolbarTop: top - 39 > Math.max(bounds.top, 0) ? top - 39 : Math.min(rect.bottom + 3, window.innerHeight - 40),
      };
      setAnchor(previous => previous && previous.left === next.left && previous.top === next.top
        && previous.width === next.width && previous.toolbarTop === next.toolbarTop ? previous : next);
    };
    const resize = new ResizeObserver(update);
    const mutations = new MutationObserver(update);
    resize.observe(canvas);
    mutations.observe(canvas, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "style", "open"] });
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    update();
    return () => {
      marked?.removeAttribute("data-editor-selected");
      resize.disconnect();
      mutations.disconnect();
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [enabled, id, typing, hasParent, clicked]);

  return <>
    <div ref={root}>{children}</div>
    {enabled && selected && anchor ? createPortal(
      typing && inline ? <textarea
        data-visual-controls
        aria-label="Edit text in preview"
        autoFocus
        rows={inline.multiline ? 3 : 1}
        className="fixed z-40 resize-none rounded-md border border-brand bg-card p-2 text-sm shadow-lg"
        style={{ left: anchor.left, top: anchor.top, width: anchor.width }}
        value={inline.value}
        onChange={event => inline.change(event.target.value)}
        onBlur={() => setEditingId("")}
        onKeyDown={event => {
          if (event.key === "Enter" && (!inline.multiline || event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }}
      /> : <div data-visual-controls role="group" aria-label={label + " toolbar"} className="fixed z-40 flex items-center gap-1 rounded-md border bg-card p-0.5 shadow-lg" style={{ left: anchor.left, top: anchor.toolbarTop }}>
        {inline ? <Button size="sm" variant="ghost" onClick={() => setEditingId(id)}>Edit text</Button> : null}
        <Button size="sm" variant="ghost" onClick={focusProperties}>{label}</Button>
        {parent ? <Button size="sm" variant="ghost" onClick={parent}>Section</Button> : null}
      </div>,
      document.body,
    ) : null}
  </>;
}
