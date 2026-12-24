import { SessionGate,useRole } from "@/components/dash/SessionGate";
import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ClipboardList, Eye, FileText, Globe, Image, Inbox, LayoutDashboard, Navigation, Palette, Search, Settings, Users } from "lucide-react";

import { DashShell, EmptyState, NavItem, StatusBadge } from "@/components/dash/Shell";
import { Icon } from "@/components/Icon";
import { Button } from "@/components/ui/button";
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu } from "@/components/ui/sidebar";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/cms/$siteSlug")({
  component: ProtectedScreen,
});

const TOP = [
  { to: "/cms/$siteSlug", label: "Overview", icon: LayoutDashboard },
  { to: "/cms/$siteSlug/pages", label: "Pages", icon: FileText },
] as const;

const BOTTOM = [
  { to: "/cms/$siteSlug/appearance", label: "Website Appearance", icon: Palette },
  { to: "/cms/$siteSlug/navigation", label: "Navigation", icon: Navigation },
  { to: "/cms/$siteSlug/media", label: "Media Library", icon: Image },
  { to: "/cms/$siteSlug/forms", label: "Forms", icon: ClipboardList },
  { to: "/cms/$siteSlug/inquiries", label: "Inquiries", icon: Inbox },
  { to: "/cms/$siteSlug/seo", label: "SEO Settings", icon: Search },
  { to: "/cms/$siteSlug/settings", label: "Website Settings", icon: Settings },
  { to: "/cms/$siteSlug/users", label: "Users and Permissions", icon: Users },
] as const;

function ProtectedScreen() { return <SessionGate key={Route.useParams().siteSlug} slug={Route.useParams().siteSlug}><CmsLayout /></SessionGate>; }

function CmsLayout() {
  const { siteSlug } = Route.useParams();
  const { site, modules, state } = useSiteData(siteSlug);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const role=useRole();
  const base = `/cms/${siteSlug}`;
  const canManage=role==="Super Admin" || role==="Website Owner";
  const readOnly=role==="Viewer" || (!canManage && !pathname.startsWith(base+"/content/") && ![base+"/pages",base+"/media"].includes(pathname));
  const isActive = (to: string) => {
    const path = to.replace("$siteSlug", siteSlug);
    return path === base ? pathname === base || pathname === `${base}/` : pathname.startsWith(path);
  };
  const owner = state.users.find((u) => u.id === site?.ownerId);
  const initials = (site?.name ?? "?").split(" ").map((w) => w[0] ?? "").join("").slice(0, 2).toUpperCase();
  return (
    <DashShell
      light
      brand={
        <Link to="/admin/websites" className="flex items-center gap-2.5 overflow-hidden">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">{initials}</span>
          <span className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-sm font-semibold">{site?.name ?? "Unknown website"}</span>
            <span className="block truncate text-xs text-muted-foreground">Website dashboard</span>
          </span>
        </Link>
      }
      nav={
        <>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {TOP.map((item) => (
                  <NavItem key={item.to} label={item.label} active={isActive(item.to)}>
                    <Link to={item.to} params={{ siteSlug }}><item.icon /><span>{item.label}</span></Link>
                  </NavItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          {modules.length > 0 ? (
            <SidebarGroup>
              <SidebarGroupLabel>Content</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {modules.map((m) => (
                    <NavItem key={m.id} label={m.name} active={pathname === `${base}/content/${m.id}`}>
                      <Link to="/cms/$siteSlug/content/$moduleId" params={{ siteSlug, moduleId: m.id }}><Icon name={m.icon} /><span>{m.name}</span></Link>
                    </NavItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ) : null}
          <SidebarGroup>
            <SidebarGroupLabel>Website</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {BOTTOM.filter(item=>canManage || item.label==="Media Library").map((item) => (
                  <NavItem key={item.to} label={item.label} active={isActive(item.to)}>
                    <Link to={item.to} params={{ siteSlug }}><item.icon /><span>{item.label}</span></Link>
                  </NavItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </>
      }
      footer={
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <p className="truncate text-sm font-medium">{owner?.name ?? "No owner"}</p>
          <p className="truncate text-xs text-muted-foreground">{owner ? "Website owner" : "Assign one in admin"}</p>
        </div>
      }
      topbar={
        site ? (
          <>
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <StatusBadge status={site.status} />
              <span className="hidden truncate text-sm text-muted-foreground sm:block">/sites/{site.slug}</span>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/preview/$siteSlug" params={{ siteSlug }} search={isActive("/cms/$siteSlug/pages") ? { from: "pages" } : {}}>
                <Eye />Preview
              </Link>
            </Button>
            {site.status === "published" ? (
              <Button asChild size="sm">
                <Link to="/sites/$siteSlug" params={{ siteSlug }} target="_blank" rel="noopener noreferrer">
                  <Globe />View site
                </Link>
              </Button>
            ) : null}
          </>
        ) : null
      }
    >
      {site ? null : <EmptyState title="Website not found" text="Loading your website. Check your membership if it does not appear." action={<Button asChild><Link to="/admin/websites">Back to websites</Link></Button>} />}
      {readOnly && pathname!==base && <p className="mb-4 text-sm text-muted-foreground">Read-only access</p>}
      <fieldset className="min-w-0" disabled={readOnly}><Outlet /></fieldset>
    </DashShell>
  );
}
