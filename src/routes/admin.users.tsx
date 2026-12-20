import {Invite} from "@/components/dash/Invite";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, StatusBadge } from "@/components/dash/Shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pageHead } from "@/lib/head";
import { useCms } from "@/lib/cms/store";

export const Route = createFileRoute("/admin/users")({
  head: () => pageHead("Users", "Platform users, their roles and the websites they can manage."),
  component: Users,
});

function Users() {
  const s = useCms();
  return (
    <>
      <PageHeader title="Users" description="Manage website memberships and account roles." actions={<Invite />} />
      <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead>Websites</TableHead><TableHead>Status</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {s.users.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </TableCell>
                <TableCell>{u.role}</TableCell>
                <TableCell className="text-muted-foreground">
                  {u.role === "Super Admin" ? "All websites" : u.siteIds.map((id) => s.websites.find((w) => w.id === id)?.name ?? "").filter(Boolean).join(", ") || "None"}
                </TableCell>
                <TableCell><StatusBadge status={u.status} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-4">
        {[
          ["Super Admin", "Manages every website, industry, template, module and user."],
          ["Website Owner", "Manages assigned websites: pages, appearance, content, media and users."],
          ["Editor", "Creates and edits content and media in the modules assigned to them."],
          ["Viewer", "Can look at the dashboard but cannot change anything."],
        ].map(([role, text]) => (
          <div key={role} className="rounded-xl border bg-card p-4">
            <p className="text-sm font-semibold">{role}</p>
            <p className="mt-1 text-xs text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
    </>
  );
}
