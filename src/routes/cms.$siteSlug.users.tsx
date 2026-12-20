import {Invite} from "@/components/dash/Invite";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, StatusBadge } from "@/components/dash/Shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pageHead } from "@/lib/head";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/cms/$siteSlug/users")({
  head: () => pageHead("Users and permissions", "People who can manage this website and their roles."),
  component: SiteUsers,
});

function SiteUsers() {
  const { siteSlug } = Route.useParams();
  const { site, state } = useSiteData(siteSlug);
  if (!site) return null;
  const users = state.users.filter((u) => u.siteIds.includes(site.id));
  return (
    <>
      <PageHeader title="Users and permissions" description="Manage access to this website." actions={<Invite tenant={site.id}/>} />
      <div className="max-w-3xl overflow-hidden rounded-xl border bg-card shadow-soft">
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell><p className="font-medium">{u.name}</p><p className="text-xs text-muted-foreground">{u.email}</p></TableCell>
                <TableCell>{u.role}</TableCell>
                <TableCell><StatusBadge status={u.status} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
