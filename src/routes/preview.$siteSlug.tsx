import { SessionGate } from "@/components/dash/SessionGate";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";

import { DEVICE_WIDTH, DeviceToggle, type Device } from "@/components/dash/DeviceToggle";
import { EmptyState, StatusBadge } from "@/components/dash/Shell";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/preview/$siteSlug")({
  validateSearch: (search: Record<string, unknown>): { from?: "pages" } =>
    search["from"] === "pages" ? { from: "pages" } : {},
  head: () => ({ meta: [...pageHead("Website preview", "Preview a website, including pages that are not published yet.").meta, { name: "robots", content: "noindex" }] }),
  component: ProtectedScreen,
});

function ProtectedScreen() { return <SessionGate key={Route.useParams().siteSlug} slug={Route.useParams().siteSlug}><Preview /></SessionGate>; }

function Preview() {
  const { siteSlug } = Route.useParams();
  const { from } = Route.useSearch();
  const {state:s} = useSiteData(siteSlug);
  const [slug, setSlug] = useState("home");
  const [device, setDevice] = useState<Device>("desktop");
  const site = s.websites.find((w) => w.slug === siteSlug);
  const pages = site ? s.pages.filter((p) => p.siteId === site.id) : [];
  const page = pages.find((p) => p.slug === slug) ?? pages[0];
  if (!site || !page) {
    return (
      <div className="p-10">
        <EmptyState
          title="Nothing to preview"
          text="The website is loading or has no pages to preview."
          action={
            <Button asChild>
              {from === "pages"
                ? <Link to="/cms/$siteSlug/pages" params={{ siteSlug }}>Back to Pages</Link>
                : <Link to="/admin/websites">Back to websites</Link>}
            </Button>
          }
        />
      </div>
    );
  }
  return (
    <div className="flex h-screen flex-col bg-canvas">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b bg-card px-4 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="flex min-w-0 items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link to={from === "pages" ? "/cms/$siteSlug/pages" : "/cms/$siteSlug"} params={{ siteSlug }}>
              <ArrowLeft />{from === "pages" ? "Back to Pages" : "Dashboard"}
            </Link>
          </Button>
          <p className="truncate text-sm font-medium">{site.name} <span className="text-muted-foreground">· {page.title}</span></p>
        </div>
        <DeviceToggle value={device} onChange={setDevice} />
        <div className="hidden items-center justify-end gap-3 sm:flex">
          <span className="text-xs text-muted-foreground">Preview includes unpublished pages</span>
          <StatusBadge status={page.status} />
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-0 sm:p-4">
        <div className="mx-auto min-h-full overflow-hidden bg-card shadow-soft transition-[max-width] sm:rounded-lg" style={{ maxWidth: DEVICE_WIDTH[device] }}>
          <SiteRenderer state={s} site={site} page={page} mode="preview" onNavigate={setSlug} />
        </div>
      </div>
    </div>
  );
}
