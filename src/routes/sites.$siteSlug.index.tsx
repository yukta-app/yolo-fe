import { createFileRoute } from "@tanstack/react-router";

import { PublicPage, publicHead } from "@/components/site/PublicPage";
import { getCmsState } from "@/lib/cms/store";

export const Route = createFileRoute("/sites/$siteSlug/")({
  head: ({ params }) => publicHead(params.siteSlug, "home", getCmsState()),
  component: SiteHome,
});

function SiteHome() {
  const { siteSlug } = Route.useParams();
  return <PublicPage siteSlug={siteSlug} pageSlug="home" />;
}
