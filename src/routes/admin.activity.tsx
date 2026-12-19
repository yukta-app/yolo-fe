import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/dash/Shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pageHead } from "@/lib/head";
import { useCms } from "@/lib/cms/store";

export const Route = createFileRoute("/admin/activity")({
  head: () => pageHead("Activity logs", "A record of who changed what across the platform."),
  component: ActivityLog,
});

function ActivityLog() {
  const s = useCms();
  return (
    <>
      <PageHeader title="Activity logs" description="Who did what, most recent first." />
      <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
        <Table>
          <TableHeader>
            <TableRow><TableHead>When</TableHead><TableHead>Who</TableHead><TableHead>What</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {s.activity.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="whitespace-nowrap text-muted-foreground">{a.at}</TableCell>
                <TableCell className="font-medium">{a.actor}</TableCell>
                <TableCell>{a.action} <span className="font-medium">{a.target}</span></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
