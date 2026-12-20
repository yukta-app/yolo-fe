import { siteInTemplate, templatePreviewState } from "@/components/dash/TemplateThumb";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { CmsState, TemplateDef } from "@/lib/cms/types";

export function TemplatePreviewDialog({ state, template, onClose }: { state: CmsState; template: TemplateDef | undefined; onClose: () => void }) {
  const previewState = template ? templatePreviewState(state, template) : state;
  const site = template ? siteInTemplate(previewState, template) : undefined;
  const page = site ? previewState.pages.find((p) => p.siteId === site.id && p.slug === "home") : undefined;
  return (
    <Dialog open={template !== undefined} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="flex h-[88vh] max-w-6xl flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl">
        <DialogHeader className="border-b px-5 py-4">
          <DialogTitle>{template?.name}</DialogTitle>
          <DialogDescription>Shown with sample content from a demo website.</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {site && page ? <SiteRenderer state={previewState} site={site} page={page} mode="preview" /> : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
