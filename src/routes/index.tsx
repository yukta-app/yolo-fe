import {loadHostedSite} from "@/lib/cms/live";
import {PublicPage,publicHead} from "@/components/site/PublicPage";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Globe, LayoutDashboard, PenLine } from "lucide-react";

import { BrandMark, StatusBadge } from "@/components/dash/Shell";
import { SiteThumb } from "@/components/dash/TemplateThumb";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { useCms } from "@/lib/cms/store";

export const Route = createFileRoute("/")({
  loader:()=>loadHostedSite(),
  head: ({loaderData}) => loaderData ? publicHead(loaderData.websites[0]?.slug ?? "","home",loaderData) : pageHead("Website builder for every industry", "Create, customize and manage websites for schools, cafes, companies and more from one platform."),
  component: Index,
});

function Index() {
  const hosted=Route.useLoaderData();
  if(hosted) return <PublicPage state={hosted} siteSlug={hosted.websites[0]?.slug ?? ""} pageSlug="home"/>;
  return <Landing/>;
}

function Landing(){
  const state = useCms();
  const demos = state.websites.filter((w) => ["site-gvs", "site-ub", "site-apex"].includes(w.id));
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <BrandMark className="[--sidebar-accent:var(--primary)] [--sidebar-foreground:var(--primary-foreground)]" />
          <span className="text-lg font-semibold tracking-tight">Yolo</span>
        </div>
        <Button asChild size="sm">
          <Link to="/admin">Open admin</Link>
        </Button>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24">
        <section className="py-14 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Multi-tenant website builder</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.02] md:text-7xl">
            One platform. A different website for every organization.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            Schools, cafes and companies each get their own template, content and dashboard, all running on the same engine.
            Pick a workspace below to look around.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/admin"><LayoutDashboard />Super admin dashboard</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/admin/websites/new">Create a website</Link>
            </Button>
          </div>
        </section>

        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl">Demo websites</h2>
            <p className="hidden text-sm text-muted-foreground sm:block">Three industries, three templates, one engine</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {demos.map((site) => {
              const template = state.templates.find((t) => t.id === site.templateId);
              const industry = state.industries.find((i) => i.id === site.industryId);
              return (
                <article key={site.id} className="overflow-hidden rounded-2xl border bg-card shadow-soft">
                  <SiteThumb state={state} site={site} className="aspect-[16/11] w-full border-b" />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold">{site.name}</h3>
                        <p className="truncate text-sm text-muted-foreground">{industry?.name} · {template?.name}</p>
                      </div>
                      <StatusBadge status={site.status} />
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link to="/sites/$siteSlug" params={{ siteSlug: site.slug }}><Globe />Visit site</Link>
                      </Button>
                      <Button asChild size="sm">
                        <Link to="/cms/$siteSlug" params={{ siteSlug: site.slug }}><PenLine />Owner dashboard</Link>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-16 grid gap-px overflow-hidden rounded-2xl border bg-border md:grid-cols-3">
          {[
            { title: "Super admin", text: "Create websites, assign industries and templates, switch content modules on and off.", to: "/admin" as const, cta: "Open admin" },
            { title: "Templates", text: "Eight distinct designs that all read the same website content.", to: "/admin/templates" as const, cta: "Browse templates" },
            { title: "Content modules", text: "Menus, notices, faculty, services and more, each with its own fields.", to: "/admin/modules" as const, cta: "See modules" },
          ].map((c) => (
            <Link key={c.title} to={c.to} className="group bg-card p-7 transition-colors hover:bg-accent">
              <h3 className="font-display text-2xl">{c.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.text}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-brand">
                {c.cta}<ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
}
