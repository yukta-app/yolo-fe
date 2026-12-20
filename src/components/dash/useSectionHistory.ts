import { useState } from "react";
import { getCmsState, mutate, persistPagePatch, updateSections } from "@/lib/cms/store";
import type { Page, Section } from "@/lib/cms/types";

interface History {
  current: Section[];
  undo: Section[][];
  redo: Section[][];
  group?: string;
  timestamp: number;
}

export function useSectionHistory(page: Page | undefined) {
  const [histories, setHistories] = useState<Record<string, History>>({});
  const history = page && histories[page.id]?.current === page.sections ? histories[page.id] : undefined;
  function commit(id: string, sections: Section[], next: History) {
    setHistories(previous => ({ ...previous, [id]: next }));
    mutate(state => updateSections(state, id, () => sections));
    persistPagePatch(id, { sections, updatedAt: new Date().toISOString().slice(0, 10) }, true);
  }
  function change(update: (sections: Section[]) => Section[], group?: string) {
    if (!page) return;
    const current = getCmsState().pages.find(item => item.id === page.id)?.sections ?? page.sections;
    const next = update(current);
    if (next === current) return;
    const timestamp = Date.now();
    const last = histories[page.id];
    const sameHistory = last?.current === current ? last : undefined;
    const undo = group && sameHistory?.group === group && timestamp - sameHistory.timestamp < 800
      ? sameHistory.undo
      : [...(sameHistory?.undo ?? []), current].slice(-50);
    commit(page.id, next, { current: next, undo, redo: [], timestamp, ...(group ? { group } : {}) });
  }
  function undo() {
    const prior = history?.undo.at(-1);
    if (!page || !history || !prior) return;
    commit(page.id, prior, { current: prior, undo: history.undo.slice(0, -1), redo: [...history.redo, page.sections], timestamp: 0 });
  }
  function redo() {
    const next = history?.redo.at(-1);
    if (!page || !history || !next) return;
    commit(page.id, next, { current: next, undo: [...history.undo, page.sections], redo: history.redo.slice(0, -1), timestamp: 0 });
  }
  return { change, undo, redo, canUndo: Boolean(history?.undo.length), canRedo: Boolean(history?.redo.length) };
}
