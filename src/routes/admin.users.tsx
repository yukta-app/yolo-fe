import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";
import { PageHeader, StatusBadge } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pageHead } from "@/lib/head";
import { mutate, newId, persistUser, useCms } from "@/lib/cms/store";
import type { User, UserRole } from "@/lib/cms/types";

export const Route = createFileRoute("/admin/users")({
  head: () => pageHead("Users", "Platform users, their roles and the websites they can manage."),
  component: Users,
});

const ROLES: UserRole[] = ["Website Owner", "Editor", "Viewer"];

function Invite() {
  const s = useCms();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("Editor");
  const [siteId, setSiteId] = useState("");
  const save = () => {
    const user: User = { id: `u-${newId()}`, name: name.trim(), email: email.trim(), role, siteIds: siteId ? [siteId] : [], status: "Invited" };
    mutate((st) => ({ ...st, users: [...st.users, user] }));
    persistUser(user);
    toast.success(`${user.name} added as invited`, { description: "Invitation emails are not sent yet." });
    setOpen(false);
    setName("");
    setEmail("");
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus />Invite user</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a user</DialogTitle>
          <DialogDescription>A person can belong to several websites with a different role on each.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Field label="Full name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Role">
            <Select value={role} onValueChange={(v) => setRole(ROLES.find((r) => r === v) ?? "Editor")}>
              <SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger>
              <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Website">
            <Select value={siteId} onValueChange={setSiteId}>
              <SelectTrigger aria-label="Website"><SelectValue placeholder="Choose a website" /></SelectTrigger>
              <SelectContent>{s.websites.map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={!name.trim() || !email.includes("@") || !siteId} onClick={save}>Add user</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Users() {
  const s = useCms();
  return (
    <>
      <PageHeader title="Users" description="Sign-in is not connected yet, so these are sample people. Roles decide what each person will be able to do." actions={<Invite />} />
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
