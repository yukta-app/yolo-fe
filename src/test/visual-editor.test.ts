import { afterEach, expect, it, vi } from "vitest";
import { patchPage } from "@/lib/cms/api";
import { makeSection } from "@/lib/cms/sections";
import { mutate, persistPagePatch, writePage } from "@/lib/cms/store";
import type { Page } from "@/lib/cms/types";
import { editorId, parseEditorId, sectionStyle, styleFields, styleProp, type VisualTarget } from "@/lib/cms/visual";

vi.mock("@/lib/cms/api", async importOriginal => ({
  ...await importOriginal<typeof import("@/lib/cms/api")>(),
  patchPage: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ demoMode: false }));

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

it("round-trips section fields, repeated card fields and nested navigation IDs", () => {
  const targets: VisualTarget[] = [
    { scope: "section", id: "hero.23", element: { kind: "text", key: "title" } },
    { scope: "section", id: "features", element: { kind: "item", index: 2, key: "text" } },
    { scope: "nav", id: "parent.child" },
    { scope: "entry", id: "faculty-3", field: "title" },
  ];
  for (const target of targets) expect(parseEditorId(editorId(target))).toEqual(target);
  expect(parseEditorId("section.%invalid.section")).toBeNull();
});

it("reads validated styles from existing section props", () => {
  const section = makeSection("hero-banner", "hero");
  const target = { kind: "button" } satisfies { kind: "button" };
  const values = new Map([
    ["fontSize", "24"],
    ["fontFamily", "Heading font"],
    ["fontWeight", "900"],
    ["letterSpacing", "-1.5"],
    ["color", "url(https://example.com)"],
    ["paddingInline", "9999"],
  ]);
  for (const field of styleFields(target)) {
    const value = values.get(field.key);
    if (value) section.props[styleProp(target, field)] = value;
  }
  expect(sectionStyle(section, target)).toEqual({
    fontSize: "24px", fontFamily: "var(--site-heading-font)", fontWeight: "900", letterSpacing: "-1.5px",
  });
});

it("coalesces changes into a single draft write and folds pending edits into publish", async () => {
  vi.useFakeTimers();
  const original = makeSection("hero-banner", "hero");
  const page: Page = {
    id: "visual-page", siteId: "site", title: "Home", slug: "home", status: "published",
    sections: [original], seoTitle: "", seoDescription: "", updatedAt: "",
  };
  mutate(state => ({ ...state, pages: [page] }));
  const save = vi.mocked(patchPage).mockResolvedValue(page);
  const latest = [{ ...original, props: { ...original.props, title: "Visual title" } }];
  persistPagePatch(page.id, { sections: page.sections }, true);
  persistPagePatch(page.id, { sections: latest }, true);
  expect(save).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(450);
  expect(save).toHaveBeenCalledExactlyOnceWith(page.id, { sections: latest });
  save.mockClear();
  persistPagePatch(page.id, { sections: latest }, true);
  await writePage(page.id, { sections: latest, status: "published" });
  await vi.runAllTimersAsync();
  expect(save).toHaveBeenCalledExactlyOnceWith(page.id, { sections: latest, status: "published" });
});
