import type { ReactNode } from "react";

import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenuButton, SidebarMenuItem,
  SidebarProvider, SidebarRail, SidebarTrigger,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8 shrink-0", className)} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-sidebar-accent" />
      <rect x="14" y="16" width="36" height="9" rx="2.5" className="fill-brand" />
      <rect x="14" y="29" width="16" height="19" rx="2.5" className="fill-sidebar-foreground" />
      <rect x="34" y="29" width="16" height="8" rx="2.5" className="fill-sidebar-foreground/65" />
      <rect x="34" y="40" width="16" height="8" rx="2.5" className="fill-sidebar-foreground/35" />
    </svg>
  );
}

export function DashShell({
  light = false,
  brand,
  nav,
  footer,
  topbar,
  children,
}: {
  light?: boolean;
  brand: ReactNode;
  nav: ReactNode;
  footer: ReactNode;
  topbar: ReactNode;
  children: ReactNode;
}) {
  return (
    <SidebarProvider className={cn(light && "cms-light-sidebar")}>
      <Sidebar collapsible="icon">
        <SidebarHeader className="p-3">{brand}</SidebarHeader>
        <SidebarContent>{nav}</SidebarContent>
        <SidebarFooter className="p-3">{footer}</SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur">
          <SidebarTrigger />
          <div className="flex min-w-0 flex-1 items-center gap-3">{topbar}</div>
        </header>
        <div className="mx-auto w-full max-w-7xl p-5 md:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

/** Wraps a router Link so it looks and behaves like a sidebar item. */
export function NavItem({ label, active, children }: { label: string; active: boolean; children: ReactNode }) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={active} tooltip={label} className="data-[active=true]:font-semibold">
        {children}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-7 grid grid-cols-[minmax(0,1fr)] gap-4 sm:flex sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-4xl leading-tight text-foreground">{title}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

const STATUS_CLASS: Record<string, string> = {
  published: "bg-success-soft text-success",
  active: "bg-success-soft text-success",
  draft: "bg-muted text-muted-foreground",
  scheduled: "bg-brand-soft text-brand",
  invited: "bg-brand-soft text-brand",
  suspended: "bg-warning-soft text-warning",
  archived: "bg-danger-soft text-destructive",
};

export function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase();
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", STATUS_CLASS[key] ?? "bg-muted text-muted-foreground")}>
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-14 text-center">
      <p className="font-display text-2xl">{title}</p>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{text}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Panel({ title, description, actions, children, className }: { title?: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border bg-card shadow-soft", className)}>
      {title ? (
        <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold">{title}</h2>
            {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}
