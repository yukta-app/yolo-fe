import { createFileRoute } from "@tanstack/react-router";

import { buildSitemap } from "@/lib/cms/seo";
import { getCmsState } from "@/lib/cms/store";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = new URL(request.url).origin;
        return new Response(buildSitemap(getCmsState(), origin), {
          headers: { "content-type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});
