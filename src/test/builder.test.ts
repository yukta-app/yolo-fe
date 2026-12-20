import { expect, it } from "vitest";
import { placeSection } from "@/lib/cms/builder";
import { makeSection } from "@/lib/cms/sections";
import { DEVICE_WIDTH } from "@/components/dash/DeviceToggle";

it("moves before a target, appends and preserves the source array", () => {
  const a = makeSection("hero-banner", "a");
  const b = makeSection("about", "b");
  const c = makeSection("faq", "c");
  const original = [a, b, c];
  expect(placeSection(original, c, a.id)).toEqual([c, a, b]);
  expect(placeSection(original, a, c.id)).toEqual([b, a, c]);
  expect(placeSection(original, a)).toEqual([b, c, a]);
  expect(placeSection(original, b, b.id)).toBe(original);
  expect(placeSection([a, c], b, c.id)).toEqual(original);
  expect(original).toEqual([a, b, c]);
});

it("uses exact device widths", () => {
  expect(DEVICE_WIDTH).toEqual({ desktop: 1280, tablet: 768, mobile: 375 });
});
