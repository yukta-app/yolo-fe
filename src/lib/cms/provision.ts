import { getRequestHeader } from "@tanstack/react-start/server";
import { createServerFn } from "@tanstack/react-start";
import { apiPost } from "@/lib/api";
import { isWebsite, isPageList } from "./api";
import type { Entry, Page, Website } from "./types";

interface ProvisionInput {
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
