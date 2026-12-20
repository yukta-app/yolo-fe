import { createFileRoute } from "@tanstack/react-router";

import { PublicPage, publicHead } from "@/components/site/PublicPage";
import { emptyPublicState, loadLiveSite } from "@/lib/cms/live";

export const Route = createFileRoute("/sites/$siteSlug/")({
  loader: ({params}) => loadLiveSite({data:params.siteSlug}),
  head: ({ params, loaderData }) => publicHead(params.siteSlug, "home", loaderData ?? emptyPublicState),
  component: SiteHome,
});

function SiteHome() {
  const { siteSlug } = Route.useParams();
  return <PublicPage state={Route.useLoaderData()} siteSlug={siteSlug} pageSlug="home" />;
}
