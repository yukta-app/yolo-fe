import {resolveHost} from "@/lib/cms/live";
import { createFileRoute } from "@tanstack/react-router";

import { buildSitemap } from "@/lib/cms/seo";
import { apiGet } from "@/lib/api";
import { demoMode } from "@/lib/auth";
import { SEED } from "@/lib/cms/seed";
import { z } from "zod";
const published = z.object({slug:z.string(),status:z.literal("published")});
const sitemap = z.object({
  websites:z.array(published.extend({id:z.string()})),
  pages:z.array(published.extend({siteId:z.string(),updatedAt:z.string()})),
});

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const host=await resolveHost(new URL(request.url));
        const {websites,pages} = demoMode ? SEED : sitemap.parse(await apiGet("/public/sitemap"));
        return new Response(buildSitemap({websites:host===null?websites:websites.filter(site=>site.slug===host),pages}, origin,host!==null), {
          headers: { "content-type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});
