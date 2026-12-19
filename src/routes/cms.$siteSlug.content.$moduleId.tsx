import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EntryForm } from "@/components/dash/EntryForm";
import { EmptyState, PageHeader, StatusBadge } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pageHead } from "@/lib/head";
import { mutate, newId, persistEntry, persistEntryDelete, persistEntryPatch, removeEntry, upsertEntry } from "@/lib/cms/store";
import type { Entry } from "@/lib/cms/types";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/cms/$siteSlug/content/$moduleId")({
  head: () => pageHead("Content", "Add, edit and publish entries for this content module."),
  component: Content,
});

function Content() {
  const { siteSlug, moduleId } = Route.useParams();
  const { site, entries, media, modules } = useSiteData(siteSlug);
  const [editing, setEditing] = useState<Entry | null>(null);
  if (!site) return null;
  const module = modules.find((m) => m.id === moduleId);
  if (!module) return <EmptyState title="Module not enabled" text="This content module is turned off for this website. Its entries are kept and return when it is turned on again." />;
  const rows = entries.filter((e) => e.moduleId === moduleId);
  const columns = module.fields.filter((f) => f.type !== "longtext" && f.type !== "richtext" && f.type !== "image").slice(0, 3);
  const create = () => setEditing({ id: `e-${newId()}`, siteId: site.id, moduleId, status: "draft", featured: false, data: {}, updatedAt: new Date().toISOString().slice(0, 10) });
  return (
    <>
      <PageHeader title={module.name} description={module.description} actions={<Button onClick={create}><Plus />New {module.singular.toLowerCase()}</Button>} />
      {rows.length === 0 ? (
        <EmptyState title={`No ${module.name.toLowerCase()} yet`} text="Add the first one to show it on the website." action={<Button onClick={create}><Plus />New {module.singular.toLowerCase()}</Button>} />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((c) => <TableHead key={c.name}>{c.label}</TableHead>)}
                <TableHead>Status</TableHead>
                <TableHead className="w-24"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((e) => (
                <TableRow key={e.id}>
                  {columns.map((c, i) => (
                    <TableCell key={c.name} className={i === 0 ? "font-medium" : "text-muted-foreground"}>
                      {i === 0 && e.featured ? <Star className="mr-1.5 inline size-3.5 fill-brand text-brand" aria-label="Featured" /> : null}
                      {String(e.data[c.name] ?? "")}
                    </TableCell>
                  ))}
                  <TableCell><StatusBadge status={e.status} /></TableCell>
                  <TableCell className="whitespace-nowrap text-right">
                    <Button variant="ghost" size="icon" aria-label="Edit" onClick={() => setEditing(e)}><Pencil /></Button>
                    <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => { mutate((s) => removeEntry(s, e.id)); persistEntryDelete(e.id); toast.success("Entry deleted"); }}><Trash2 /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {editing ? (
        <EntryForm
          key={editing.id}
          module={module}
          entry={editing}
          media={media}
          onClose={() => setEditing(null)}
          onSave={(entry) => {
            const existed = rows.some((row) => row.id === entry.id);
            mutate((s) => upsertEntry(s, entry));
            if (existed) persistEntryPatch(entry.id, entry);
            else persistEntry(entry);
            toast.success(`${module.singular} saved`);
            setEditing(null);
          }}
        />
      ) : null}
    </>
  );
}
