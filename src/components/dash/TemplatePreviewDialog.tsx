import { useState } from "react";
import { siteInTemplate, templatePreviewState } from "@/components/dash/TemplateThumb";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { CmsState, TemplateDef, Website } from "@/lib/cms/types";

function TemplatePreview({ state, site }: { state: CmsState; site: Website }) {
  const [slug, setSlug] = useState("home");
  const pages = state.pages.filter(page => page.siteId === site.id);
  const page = pages.find(item => item.slug === slug);
  if (!page) return null;
  return (
    <div key={slug} className="min-h-0 flex-1 overflow-y-auto">
      <SiteRenderer state={state} site={site} page={page} mode="preview" onNavigate={next => {
        if (pages.some(item => item.slug === next)) setSlug(next);
      }} />
    </div>
  );
}

export function TemplatePreviewDialog({ state, template, onClose }: { state: CmsState; template: TemplateDef | undefined; onClose: () => void }) {
  const previewState = template ? templatePreviewState(state, template) : state;
  const site = template ? siteInTemplate(previewState, template) : undefined;
  return (
    <Dialog open={template !== undefined} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="flex h-[88vh] max-w-6xl flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl">
        <DialogHeader className="border-b px-5 py-4">
          <DialogTitle>{template?.name}</DialogTitle>
          <DialogDescription>Shown with sample content from a demo website.</DialogDescription>
        </DialogHeader>
        {site ? <TemplatePreview key={site.templateId} site={site} state={previewState} /> : null}
      </DialogContent>
    </Dialog>
  );
}
