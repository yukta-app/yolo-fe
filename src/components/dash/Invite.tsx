import { createUser } from "@/lib/cms/api";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { mutate, newId, useCms } from "@/lib/cms/store";
import type { User, UserRole } from "@/lib/cms/types";

const ROLES: UserRole[] = ["Website Owner", "Editor", "Viewer"];

export function Invite({ tenant }: { tenant?: string }) {
  const s = useCms();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("Editor");
  const [siteId, setSiteId] = useState(tenant ?? "");
  const save = async () => {
    const user: User = {
      id: `u-${newId()}`,
      name: name.trim(),
      email: email.trim(),
      role,
      siteIds: siteId ? [siteId] : [],
      status: "Invited",
    };
    try {
      const saved = await createUser(user);
      if (!saved) throw new Error("Missing confirmation");
      mutate((st) => ({ ...st, users: [...st.users, saved] }));
    } catch {
      toast.error("User could not be invited. Check the address and permissions.");
      return;
    }
    toast.success(`${user.name} added as invited`, { description: "Invitation emails are not sent yet." });
    setOpen(false);
    setName("");
    setEmail("");
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus />
          Invite user
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a user</DialogTitle>
          <DialogDescription>
            Create an invitation for this website. An administrator activates the account.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Field label="Full name">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Email">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Role">
            <Select value={role} onValueChange={(v) => setRole(ROLES.find((r) => r === v) ?? "Editor")}>
              <SelectTrigger aria-label="Role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.filter((r) => !tenant || r !== "Website Owner").map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Website">
            <Select disabled={Boolean(tenant)} value={siteId} onValueChange={setSiteId}>
              <SelectTrigger aria-label="Website">
                <SelectValue placeholder="Choose a website" />
              </SelectTrigger>
              <SelectContent>
                {s.websites.map((w) => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button disabled={!name.trim() || !email.includes("@") || !siteId} onClick={save}>
            Add user
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
