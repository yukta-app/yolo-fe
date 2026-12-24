import { createFileRoute } from "@tanstack/react-router";
import { CmsLogin } from "@/components/dash/CmsLogin";
import { SIGN_IN_TAGLINE } from "@/components/dash/SignInScreen";
import { PublicPage, publicHead } from "@/components/site/PublicPage";
import { loadHostedSite } from "@/lib/cms/live";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/")({
  loader: () => loadHostedSite(),
  head: ({ loaderData }) => loaderData
    ? publicHead(loaderData.websites[0]?.slug ?? "", "home", loaderData)
    : pageHead("Sign in to Yolo CMS", SIGN_IN_TAGLINE),
  component: Index,
});

function Index() {
  const hosted = Route.useLoaderData();
  return hosted ? <PublicPage state={hosted} siteSlug={hosted.websites[0]?.slug ?? ""} pageSlug="home" /> : <CmsLogin />;
}
