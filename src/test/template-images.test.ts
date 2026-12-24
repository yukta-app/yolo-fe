import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { IMG, legacyTemplateImage } from "@/lib/cms/images";

it("serves bundled template photos and resolves every legacy sample URL", () => {
  const bundled = new Set(Object.values(IMG));
  for (const image of bundled) {
    const webpHeader = readFileSync(join("public", image)).subarray(8, 12).toString();
    expect(webpHeader).toBe("WEBP");
  }

  const legacyAssets = readdirSync("src/assets").filter((name) => name.endsWith(".jpg.asset.json"));
  expect(legacyAssets.length).toBe(Object.keys(IMG).length);
  for (const name of legacyAssets) {
    const data: unknown = JSON.parse(readFileSync(join("src/assets", name), "utf8"));
    if (!data || typeof data !== "object" || !("url" in data) || typeof data.url !== "string") {
      throw new Error("Missing legacy image URL in " + name);
    }
    expect(bundled).toContain(legacyTemplateImage(data.url));
  }
  expect(legacyTemplateImage("/template-photos/unknown.webp")).toBeUndefined();
});
