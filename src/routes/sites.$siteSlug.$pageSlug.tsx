import { createFileRoute } from "@tanstack/react-router";

import { PublicPage, publicHead } from "@/components/site/PublicPage";
import { emptyPublicState, loadLiveSite } from "@/lib/cms/live";

export const Route = createFileRoute("/sites/$siteSlug/$pageSlug")({
  loader: ({params}) => loadLiveSite({data:params.siteSlug}),
  head: ({ params, loaderData }) => publicHead(params.siteSlug, params.pageSlug, loaderData ?? emptyPublicState),
  component: SitePage,
});

function SitePage() {
  const { siteSlug, pageSlug } = Route.useParams();
  return <PublicPage state={Route.useLoaderData()} siteSlug={siteSlug} pageSlug={pageSlug} />;
}
