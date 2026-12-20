import {fetchPages,fetchEntries} from "@/lib/cms/api";
import {provisionWebsite} from "@/lib/cms/provision";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Archive, Ban, Copy, Eye, Globe, MoreHorizontal, PenLine, Plus, Rocket, Search, Settings } from "lucide-react";
import { toast } from "sonner";

import { EmptyState, PageHeader, StatusBadge } from "@/components/dash/Shell";
import { formatDate } from "@/components/site/context";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pageHead } from "@/lib/head";
import { mutate, newId, persistWebsitePatch, updateSite, useCms } from "@/lib/cms/store";
import type { Website, WebsiteStatus } from "@/lib/cms/types";

interface ListSearch {
  q?: string;
  status?: string;
  sort?: string;
}

/** Keeps only the filters that are set, so the address stays short. */
function cleanSearch(v: ListSearch): ListSearch {
  const out: ListSearch = {};
  if (v.q) out.q = v.q;
  if (v.status && v.status !== "all") out.status = v.status;
  if (v.sort && v.sort !== "newest") out.sort = v.sort;
  return out;
}

export const Route = createFileRoute("/admin/websites/")({
  validateSearch: (search: Record<string, unknown>): ListSearch => {
    const text = (key: string) => {
      const v = search[key];
      return typeof v === "string" ? v : "";
    };
    return cleanSearch({ q: text("q"), status: text("status"), sort: text("sort") });
  },
  head: () => pageHead("Websites", "Create, publish, suspend and manage every website on the platform."),
  component: Websites,
});

function setStatus(site: Website, status: WebsiteStatus, verb: string) {
  mutate((s) => updateSite(s, site.id, { status }));
  persistWebsitePatch(site.id, { status });
  toast.success(`${site.name} ${verb}`);
}

function Websites() {
  const s = useCms();
  const { q = "", status = "all", sort = "newest" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const term = q.toLowerCase();
  const rows = s.websites
    .filter((w) => (status === "all" || w.status === status) && (!term || w.name.toLowerCase().includes(term) || w.slug.includes(term)))
    .toSorted((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt)));

  return (
    <>
      <PageHeader
        title="Websites"
        description="Every website shares the same engine. Each one has its own template, modules and content."
        actions={<Button asChild><Link to="/admin/websites/new"><Plus />New website</Link></Button>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search websites"
            placeholder="Search by name or address"
            className="bg-card pl-9"
            value={q}
            onChange={(e) => void navigate({ to: ".", search: (prev) => cleanSearch({ ...prev, q: e.target.value }), replace: true })}
          />
        </div>
        <Select value={status} onValueChange={(v) => void navigate({ to: ".", search: (prev) => cleanSearch({ ...prev, status: v }) })}>
          <SelectTrigger aria-label="Filter by status" className="w-40 bg-card"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => void navigate({ to: ".", search: (prev) => cleanSearch({ ...prev, sort: v }) })}>
          <SelectTrigger aria-label="Sort" className="w-40 bg-card"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="name">Name A–Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No websites match" text="Try a different search or status filter." />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Website</TableHead>
                <TableHead>Industry</TableHead>
                <TableHead>Template</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-10"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((w) => (
                <TableRow key={w.id}>
                  <TableCell>
                    <Link to="/admin/websites/$siteId" params={{ siteId: w.id }} className="font-medium hover:text-brand">{w.name}</Link>
                    <p className="text-xs text-muted-foreground">/sites/{w.slug}</p>
                  </TableCell>
                  <TableCell>{s.industries.find((i) => i.id === w.industryId)?.name}</TableCell>
                  <TableCell>{s.templates.find((t) => t.id === w.templateId)?.name}</TableCell>
                  <TableCell>{s.users.find((u) => u.id === w.ownerId)?.name ?? "Unassigned"}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(w.createdAt)}</TableCell>
                  <TableCell><StatusBadge status={w.status} /></TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={`Actions for ${w.name}`}><MoreHorizontal /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuItem asChild><Link to="/admin/websites/$siteId" params={{ siteId: w.id }}><Settings />Manage</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link to="/cms/$siteSlug" params={{ siteSlug: w.slug }}><PenLine />Owner dashboard</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link to="/preview/$siteSlug" params={{ siteSlug: w.slug }}><Eye />Preview</Link></DropdownMenuItem>
                        {w.status === "published" ? (
                          <DropdownMenuItem asChild><Link to="/sites/$siteSlug" params={{ siteSlug: w.slug }}><Globe />Visit live site</Link></DropdownMenuItem>
                        ) : null}
                        <DropdownMenuSeparator />
                        {w.status === "published" ? (
                          <DropdownMenuItem onSelect={() => setStatus(w, "draft", "unpublished")}><Rocket />Unpublish</DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onSelect={() => setStatus(w, "published", "published")}><Rocket />Publish</DropdownMenuItem>
                        )}
                        {w.status !== "suspended" ? <DropdownMenuItem onSelect={() => setStatus(w, "suspended", "suspended")}><Ban />Suspend</DropdownMenuItem> : null}
                        {w.status !== "archived" ? <DropdownMenuItem onSelect={() => setStatus(w, "archived", "archived")}><Archive />Archive</DropdownMenuItem> : null}
                        <DropdownMenuItem
                          onSelect={async () => {
                            const id = "site-"+newId();
                            const {domainVerification,...original}=w;
                            const site:Website={...original,id,customDomain:"",name:w.name+" (copy)",slug:w.slug+"-"+newId(),status:"draft"};
                            try {
                              const [sourcePages,sourceEntries]=await Promise.all([fetchPages(w.id),fetchEntries(w.id)]);
                              const pages=sourcePages.map(page=>({...page,id:newId(),siteId:id}));
                              const entries=sourceEntries.map(entry=>({...entry,id:newId(),siteId:id}));
                              await provisionWebsite({data:{site,pages,entries}});
                              mutate(state=>({...state,websites:[site,...state.websites],pages:[...state.pages,...pages],entries:[...state.entries,...entries]}));
                              toast.success(w.name+" duplicated as a draft");
                            } catch {toast.error("The website could not be duplicated");}
                          }}
                        >
                          <Copy />Duplicate
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
