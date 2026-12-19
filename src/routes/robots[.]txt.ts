import { createFileRoute } from "@tanstack/react-router";

import { buildRobots } from "@/lib/cms/seo";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: ({ request }) => new Response(buildRobots(new URL(request.url).origin), {
        headers: { "content-type": "text/plain; charset=utf-8" },
      }),
    },
  },
});
