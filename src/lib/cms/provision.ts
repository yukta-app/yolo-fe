import { getRequestHeader } from "@tanstack/react-start/server";
import { createServerFn } from "@tanstack/react-start";
import { apiPost, apiUpload } from "@/lib/api";
import { isMediaFile, isWebsite, isPageList } from "./api";
import type { Entry, Page, Website } from "./types";

interface ProvisionInput {
  contactFormId?: string;
  site: Website;
  pages: Page[];
  entries?: Entry[];
  invitation?: { name: string; email: string };
}

export const provisionWebsite = createServerFn({ method: "POST" })
  .validator((input: ProvisionInput) => {
    if (!isWebsite(input.site) || !isPageList(input.pages)) throw new Error("Invalid website");
    return input;
  })
  .handler(async ({ data }) => {
    const session = getRequestHeader("cookie")
      ?.split(";")
      .map((pair) => pair.trim())
      .find((pair) => pair.startsWith("yolo_session="));
    if (!session) throw new Error("Sign in required");
    await apiPost("/websites/provision", data, session);
    return data.site.id;
  });

export async function provisionWithPhotos(
  input: ProvisionInput,
  logo: File | null,
  cover: File | null,
) {
  const body = new FormData();
  body.set("payload", JSON.stringify(input));
  if (logo) body.set("logo", logo);
  if (cover) body.set("cover", cover);
  const result = await apiUpload("/websites/provision-with-photos", body);
  if (
    !result ||
    typeof result !== "object" ||
    !("media" in result) ||
    !Array.isArray(result.media) ||
    !result.media.every(isMediaFile) ||
    result.media.some((item) => item.siteId !== input.site.id)
  ) {
    throw new Error("Invalid website photo response");
  }
  return result.media;
}

export function applyPhotos(
  site: Website,
  pages: Page[],
  logo: string | undefined,
  cover: string | undefined,
) {
  if (logo) site.theme = { ...site.theme, logoUrl: logo };
  const hero = pages
    .find((page) => page.slug === "home")
    ?.sections.find((section) => section.type === "hero");
  if (cover && hero)
    hero.props = { ...hero.props, image: cover, imageAlt: site.name + " cover photo" };
}
