import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateRecord } from "@/lib/cms/mutations";
import { apiGet } from "@/lib/api";
import { isEntry } from "@/lib/cms/api";
import { mutate, updatePage, upsertEntry, writePage } from "@/lib/cms/store";

const schema = z.array(z.object({ id: z.string(), at: z.string(), author: z.string(), status: z.string() }));

export function VersionHistory({ kind, id, siteId }: { kind: "pages" | "content"; id: string; siteId: string }) {
  const [list, setList] = useState<z.infer<typeof schema>>();
  const [busy, setBusy] = useState(false);
  const base = "/" + kind + "/" + encodeURIComponent(id);
  async function load() {
    if (list) {
      setList(undefined);
      return;
    }
    setBusy(true);
    try {
      setList(schema.parse(await apiGet(base + "/versions?siteId=" + encodeURIComponent(siteId))));
    } catch {
      toast.error("Cannot load versions");
    } finally {
      setBusy(false);
    }
  }
  async function restore(restoreId: string) {
    setBusy(true);
    try {
      if (kind === "pages") {
        const page = await writePage(id, { restoreId });
        if (!page) throw new Error("Missing page");
        mutate((state) => updatePage(state, id, () => page));
      } else {
        const entry = await updateRecord(base, { restoreId });
        if (!isEntry(entry)) throw new Error("Missing entry");
        mutate((state) => upsertEntry(state, entry));
      }
      toast.success("Restored as a draft");
      setList(undefined);
    } catch {
      toast.error("Restore failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-1 text-left">
      <Button size="sm" variant="outline" onClick={load} disabled={busy} aria-expanded={Boolean(list)}>
        {list ? "Close history" : "Version history"}
      </Button>
      {list && (
        <div className="max-h-60 space-y-2 overflow-auto rounded border p-2 text-xs">
          {!list.length && <p>History begins on the first edit.</p>}
          {list.map((version) => (
            <div key={version.id} className="space-y-1 border-b pb-2">
              <p>
                {version.author} · {version.status}
              </p>
              <p>{new Date(version.at).toLocaleString()}</p>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => restore(version.id)}>
                Restore draft
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
