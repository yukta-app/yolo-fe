import { SessionGate } from "@/components/dash/SessionGate";
import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Blocks, Factory, Globe, Layers, LayoutDashboard, LayoutTemplate, Link2, Plus, ScrollText, Settings, Users } from "lucide-react";

import { BrandMark, DashShell, NavItem } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu } from "@/components/ui/sidebar";

export const Route = createFileRoute("/admin")({
  component: ProtectedScreen,
});

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/websites", label: "Websites", icon: Globe },
  { to: "/admin/industries", label: "Industries", icon: Factory },
  { to: "/admin/templates", label: "Templates", icon: LayoutTemplate },
  { to: "/admin/modules", label: "Content Modules", icon: Blocks },
  { to: "/admin/sections", label: "Section Library", icon: Layers },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/domains", label: "Domains", icon: Link2 },
  { to: "/admin/settings", label: "Platform Settings", icon: Settings },
  { to: "/admin/activity", label: "Activity Logs", icon: ScrollText },
] as const;

function ProtectedScreen() { return <SessionGate><AdminLayout /></SessionGate>; }

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <DashShell
      brand={
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
          <BrandMark />
          <span className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-sm font-semibold text-sidebar-accent-foreground">Yolo</span>
            <span className="block truncate text-xs text-sidebar-foreground/70">Super admin</span>
          </span>
        </Link>
      }
      nav={
        <SidebarGroup>
          <SidebarGroupLabel>Platform</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((item) => {
                const active = item.to === "/admin" ? pathname === "/admin" || pathname === "/admin/" : pathname.startsWith(item.to);
                return (
                  <NavItem key={item.to} label={item.label} active={active}>
                    <Link to={item.to}>
                      <item.icon />
                      <span>{item.label}</span>
                    </Link>
                  </NavItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      }
      footer={
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">PA</span>
          <span className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-sm font-medium text-sidebar-accent-foreground">Platform Admin</span>
            <span className="block truncate text-xs text-sidebar-foreground/70">Super Admin</span>
          </span>
        </div>
      }
      topbar={
        <>
          <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">Website administration</p>
          <Button asChild size="sm">
            <Link to="/admin/websites/new"><Plus />New website</Link>
          </Button>
        </>
      }
    >
      <Outlet />
    </DashShell>
  );
}
