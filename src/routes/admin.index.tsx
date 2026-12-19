import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { PageHeader, Panel, StatusBadge } from "@/components/dash/Shell";
import { formatDate } from "@/components/site/context";
import { pageHead } from "@/lib/head";
import { useCms } from "@/lib/cms/store";

export const Route = createFileRoute("/admin/")({
  head: () => pageHead("Admin dashboard", "Overview of every website, industry and template on the platform."),
  component: AdminDashboard,
});

function AdminDashboard() {
  const s = useCms();
  const count = (status: string) => s.websites.filter((w) => w.status === status).length;
  const stats = [
    { label: "Total websites", value: s.websites.length },
    { label: "Published", value: count("published") },
    { label: "Drafts", value: count("draft") },
    { label: "Suspended", value: count("suspended") },
    { label: "Industries", value: s.industries.length },
    { label: "Templates", value: s.templates.filter((t) => t.active).length },
    { label: "Website owners", value: s.users.filter((u) => u.role === "Website Owner").length },
  ];
  const recent = s.websites.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  return (
    <>
      <PageHeader title="Dashboard" description="Everything running on the platform at a glance." />
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border shadow-soft sm:grid-cols-4 lg:grid-cols-7">
        {stats.map((st) => (
          <div key={st.label} className="bg-card p-4">
            <p className="font-display text-4xl leading-none">{st.value}</p>
            <p className="mt-2 text-xs text-muted-foreground">{st.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Recently created websites"
          actions={<Link to="/admin/websites" className="inline-flex items-center gap-1 text-xs font-medium text-brand">All websites<ArrowUpRight className="size-3.5" /></Link>}
        >
          <ul className="divide-y">
            {recent.map((w) => (
              <li key={w.id}>
                <Link to="/admin/websites/$siteId" params={{ siteId: w.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3.5 transition-colors hover:bg-accent/60">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{w.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {s.industries.find((i) => i.id === w.industryId)?.name} · {s.templates.find((t) => t.id === w.templateId)?.name} · created {formatDate(w.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={w.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Recent activity" actions={<Link to="/admin/activity" className="inline-flex items-center gap-1 text-xs font-medium text-brand">View log<ArrowUpRight className="size-3.5" /></Link>}>
          <ol className="space-y-4 px-5 py-4">
            {s.activity.slice(0, 6).map((a) => (
              <li key={a.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm">
                <span className="mt-1.5 size-2 rounded-full bg-brand" />
                <div className="min-w-0">
                  <p><span className="font-medium">{a.actor}</span> {a.action} <span className="font-medium">{a.target}</span></p>
                  <p className="text-xs text-muted-foreground">{a.at}</p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  );
}
