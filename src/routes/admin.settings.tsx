import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";
import { PageHeader, Panel } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin/settings")({
  head: () => pageHead("Platform settings", "Platform name, default addresses and rules for new websites."),
  component: Settings,
});

function Settings() {
  const [name, setName] = useState("Yolo");
  const [domain, setDomain] = useState("yolo.example");
  const [email, setEmail] = useState("support@yolo.example");
  const [draftFirst, setDraftFirst] = useState(true);
  const [ownerPublish, setOwnerPublish] = useState(true);
  return (
    <>
      <PageHeader title="Platform settings" description="Defaults that apply to the whole platform." />
      <div className="max-w-3xl space-y-6">
        <Panel title="General">
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <Field label="Platform name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Support email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
            <Field label="Platform domain" hint="Websites get a subdomain of this, for example urbanbrew.yolo.example." className="sm:col-span-2"><Input value={domain} onChange={(e) => setDomain(e.target.value)} /></Field>
          </div>
        </Panel>
        <Panel title="New websites">
          <div className="divide-y">
            <div className="flex items-center justify-between gap-6 px-5 py-4">
              <span><span className="block text-sm font-medium">Start as draft</span><span className="block text-xs text-muted-foreground">New websites stay hidden until someone publishes them.</span></span>
              <Switch aria-label="Start as draft" checked={draftFirst} onCheckedChange={setDraftFirst} />
            </div>
            <div className="flex items-center justify-between gap-6 px-5 py-4">
              <span><span className="block text-sm font-medium">Owners can publish</span><span className="block text-xs text-muted-foreground">Website owners can publish pages without admin approval.</span></span>
              <Switch aria-label="Owners can publish" checked={ownerPublish} onCheckedChange={setOwnerPublish} />
            </div>
          </div>
        </Panel>
        <Button onClick={() => toast("Not saved yet", { description: "Settings will be stored once the platform's data storage is connected." })}>Save settings</Button>
      </div>
    </>
  );
}
