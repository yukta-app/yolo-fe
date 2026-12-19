import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, Globe, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Field } from "@/components/dash/Field";
import { PageHeader, Panel, StatusBadge } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/head";
import { normalizeDomain, verificationFor, verificationToken, verificationTxtName } from "@/lib/cms/domains";
import { mutate, persistWebsitePatch, updateSite, useCms } from "@/lib/cms/store";
import type { Website } from "@/lib/cms/types";

export const Route = createFileRoute("/admin/domains")({
  head: () => pageHead("Domains", "Connect custom domains with DNS TXT verification."),
  component: Domains,
});

function Domains() {
  const s = useCms();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [checking, setChecking] = useState<string>("");
  const setDraft = (id: string, value: string) => setDrafts((current) => ({ ...current, [id]: value }));
  const saveDomain = (site: Website) => {
    const domain = normalizeDomain(drafts[site.id] ?? site.customDomain);
    if (!isValidDomain(domain)) {
      toast.error("Enter a valid domain, for example www.example.com");
      return;
    }
    const domainVerification = {
      token: verificationToken(site.id),
      txtName: verificationTxtName(domain),
      status: "unverified" as const,
      verifiedAt: "",
    };
    mutate((state) => updateSite(state, site.id, { customDomain: domain, domainVerification }));
    persistWebsitePatch(site.id, { customDomain: domain, domainVerification });
    toast.success("Domain saved", { description: "Add the TXT record below, then verify it." });
  };
  const verify = async (site: Website) => {
    const domain = normalizeDomain(site.customDomain);
    if (!isValidDomain(domain)) {
      toast.error("Save a valid domain first");
      return;
    }
    const token = site.domainVerification?.token ?? verificationToken(site.id);
    setChecking(site.id);
    try {
      const response = await fetch("/api/domains/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ domain, token }),
      });
      const result: unknown = await response.json();
      if (!isVerificationResult(result)) {
        toast.error("Unexpected verification response");
        return;
      }
      const message = typeof result.message === "string" ? result.message : undefined;
      const verified = result.verified === true;
      const domainVerification = {
        token,
        txtName: verificationTxtName(domain),
        status: verified ? "verified" as const : "unverified" as const,
        verifiedAt: verified ? new Date().toISOString().slice(0, 10) : "",
      };
      mutate((state) => updateSite(state, site.id, { domainVerification }));
      persistWebsitePatch(site.id, { domainVerification });
      if (verified) toast.success("Domain verified");
      else toast.error(message ?? "TXT record not found yet");
    } catch {
      toast.error("Could not reach the DNS verifier");
    } finally {
      setChecking("");
    }
  };
  return (
    <>
      <PageHeader title="Domains" description="Set up verified custom domains. Path-based test addresses keep working for every website." />
      <div className="mb-6 max-w-4xl">
        <Panel title="Production host routing" description="What the host must do after a TXT record is verified.">
          <ul className="list-inside list-disc space-y-2 p-5 text-sm text-muted-foreground">
            <li>Point the verified domain and its <code className="font-mono">www</code> variant at this application's public host.</li>
            <li>Route the request host to the matching website, then render <code className="font-mono">/sites/&lt;slug&gt;</code> internally.</li>
            <li>Keep <code className="font-mono">robots.txt</code> and <code className="font-mono">sitemap.xml</code> reachable on the public host.</li>
            <li>The dashboard uses path-based addresses locally, so DNS changes are not needed during development.</li>
          </ul>
        </Panel>
      </div>
      <div className="space-y-5">
        {s.websites.map((site) => {
          const domain = drafts[site.id] ?? site.customDomain;
          const verification = site.domainVerification ?? verificationFor(site);
          return (
            <Panel key={site.id} title={site.name} description={`/sites/${site.slug}`} actions={site.customDomain ? <StatusBadge status={verification.status === "verified" ? "verified" : "not verified"} /> : undefined}>
              <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,1fr)]">
                <div className="space-y-3">
                  <Field label="Custom domain" hint="The TXT record must be added at this domain before verification.">
                    <div className="flex gap-2">
                      <Input value={domain} onChange={(e) => setDraft(site.id, e.target.value)} placeholder="www.example.com" />
                      <Button variant="outline" onClick={() => saveDomain(site)}>Save</Button>
                    </div>
                  </Field>
                  <div className="grid gap-2 text-sm sm:grid-cols-2">
                    <div><p className="text-xs text-muted-foreground">Platform subdomain</p><p className="font-mono text-xs">{site.slug}.yolo.example</p></div>
                    <div><p className="text-xs text-muted-foreground">Test address</p><p className="font-mono text-xs">/sites/{site.slug}</p></div>
                  </div>
                </div>
                <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
                  <div>
                    <p className="text-xs text-muted-foreground">TXT record name</p>
                    <div className="mt-1 flex items-center gap-2"><code className="min-w-0 flex-1 truncate font-mono text-xs">{verification.txtName}</code><Button variant="ghost" size="icon" aria-label="Copy TXT record name" onClick={() => copy(verification.txtName)}><Copy className="size-3.5" /></Button></div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">TXT record value</p>
                    <div className="mt-1 flex items-center gap-2"><code className="min-w-0 flex-1 truncate font-mono text-xs">{verification.token}</code><Button variant="ghost" size="icon" aria-label="Copy TXT record value" onClick={() => copy(verification.token)}><Copy className="size-3.5" /></Button></div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button size="sm" disabled={!site.customDomain || checking === site.id} onClick={() => void verify(site)}>
                      {checking === site.id ? <RefreshCw className="size-3.5 animate-spin" /> : <Globe className="size-3.5" />}
                      {verification.status === "verified" ? "Re-check DNS" : "Verify DNS TXT"}
                    </Button>
                    {verification.status === "verified" ? <span className="flex items-center gap-1 text-xs text-success"><Check className="size-3.5" />Verified {verification.verifiedAt}</span> : null}
                  </div>
                  <p className="text-xs text-muted-foreground">Verification uses DNS-over-HTTPS. DNS changes can take a few minutes to appear.</p>
                </div>
              </div>
            </Panel>
          );
        })}
      </div>
    </>
  );
}

function copy(value: string) {
  void navigator.clipboard.writeText(value).then(() => toast.success("Copied"));
}

function isValidDomain(value: string): boolean {
  return /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(value);
}

function isVerificationResult(value: unknown): value is { verified?: unknown; message?: unknown } {
  return typeof value === "object" && value !== null;
}
