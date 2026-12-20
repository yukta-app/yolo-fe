import { API_URL } from "@/lib/api";

import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";

import { EmptyState, PageHeader } from "@/components/dash/Shell";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pageHead } from "@/lib/head";
import { useSiteData } from "@/lib/cms/useSite";

export const Route = createFileRoute("/cms/$siteSlug/inquiries")({
  head: () => pageHead("Inquiries", "Messages visitors sent through this website's forms."),
  component: Inquiries,
});

function csvCell(value: string): string {
  if (/^\s*[=+@-]/.test(value)) value = "'" + value;
  return `"${value.replaceAll('"', '""')}"`;
}

function Inquiries() {
  const { siteSlug } = Route.useParams();
  const { site, inquiries } = useSiteData(siteSlug);
  if (!site) return null;
  const dataColumns = [...new Set(inquiries.flatMap((q) => Object.keys(q.data)))];
  const exportCsv = () => {
    const header = ["Date", "Form", "Name", "Email", "Message", ...dataColumns];
    const rows = inquiries.map((q) => [q.at, q.form, q.name, q.email, q.message, ...dataColumns.map((key) => q.data[key] ?? "")]);
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${site.slug}-inquiries.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <PageHeader
        title="Inquiries"
        description="Messages submitted through this website's public forms."
        actions={inquiries.length > 0 ? <Button variant="outline" onClick={exportCsv}><Download />Export CSV</Button> : undefined}
      />
      {inquiries.length === 0 ? <EmptyState title="No inquiries yet" text="Messages from the website's forms will appear here." /> : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>From</TableHead>
                  <TableHead>Form</TableHead>
                  <TableHead>Message</TableHead>
                  {dataColumns.map((key) => <TableHead key={key}>{key}</TableHead>)}
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inquiries.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell><p className="font-medium">{q.name}</p><p className="text-xs text-muted-foreground">{q.email}</p></TableCell>
                    <TableCell>{q.form}</TableCell>
                    <TableCell className="max-w-md text-muted-foreground">{q.message}</TableCell>
                    {dataColumns.map((key) => <TableCell key={key} className="max-w-48 truncate text-xs text-muted-foreground"><Answer siteId={site.id} value={q.data[key] ?? ""}/></TableCell>)}
                    <TableCell className="whitespace-nowrap text-muted-foreground">{q.at}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </>
  );
}

function Answer({siteId,value}:{siteId:string;value:string}) {
  if (!value.startsWith("attachment:")) return value;
  const query=new URLSearchParams({siteId,path:value.slice(11)});
  return <Button variant="outline" size="sm" asChild><a href={API_URL+"/inquiries/attachment?"+query.toString()}>Download</a></Button>;
}
