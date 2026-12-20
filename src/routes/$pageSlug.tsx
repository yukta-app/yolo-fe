import { createFileRoute, notFound } from "@tanstack/react-router";
import { PublicPage, publicHead } from "@/components/site/PublicPage";
import { loadHostedSite } from "@/lib/cms/live";

export const Route = createFileRoute("/$pageSlug")({
  loader: async ({ params }) => {
    const state = await loadHostedSite();
    if (!state || !state.pages.some((page) => page.slug === params.pageSlug)) throw notFound();
    return state;
  },
  head: ({ params, loaderData }) =>
    loaderData ? publicHead(loaderData.websites[0]?.slug ?? "", params.pageSlug, loaderData) : {},
  component: HostedPage,
});

function HostedPage() {
  const state = Route.useLoaderData();
  const { pageSlug } = Route.useParams();
  return <PublicPage state={state} siteSlug={state.websites[0]?.slug ?? ""} pageSlug={pageSlug} />;
}
