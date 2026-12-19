import { createFileRoute } from "@tanstack/react-router";

import { PublicPage, publicHead } from "@/components/site/PublicPage";
import { getCmsState } from "@/lib/cms/store";

export const Route = createFileRoute("/sites/$siteSlug/$pageSlug")({
  head: ({ params }) => publicHead(params.siteSlug, params.pageSlug, getCmsState()),
  component: SitePage,
});

function SitePage() {
  const { siteSlug, pageSlug } = Route.useParams();
  return <PublicPage siteSlug={siteSlug} pageSlug={pageSlug} />;
}
