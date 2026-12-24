import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dash/Shell";
import { DesignEditor } from "@/components/dash/DesignEditor";
import { DesignPreview } from "@/components/dash/DesignPreview";
import { ThemeEditor } from "@/components/dash/ThemeEditor";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { resetTheme } from "@/lib/cms/theme-settings";
import { designTabs } from "@/lib/cms/design";
import { isBoutique } from "@/lib/cms/starter-templates";
import { mutate, writeWebsiteTheme, updateSite } from "@/lib/cms/store";
import type { Theme, Website } from "@/lib/cms/types";
import { useSiteData } from "@/lib/cms/useSite";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cms/$siteSlug/appearance")({
  head: () =>
    pageHead("Website appearance", "Customize the theme, header, contact form and footer."),
  component: Appearance,
});

function Editor({ site }: { site: Website }) {
  const { state, media } = useSiteData(site.slug);
  const [draft, setDraft] = useState<Theme>(site.theme);
  const [compare, setCompare] = useState(false);
  const [saving, setSaving] = useState(false);
  const hash = useRouterState({ select: (s) => s.location.hash });
  const part = designTabs.find((tab) => tab.id === hash)?.id ?? "theme";
  const changed = JSON.stringify(draft) !== JSON.stringify(site.theme);
  const template = state.templates.find((t) => t.id === site.templateId);
  const params = { siteSlug: site.slug };
  const comparing = compare && changed;
  const preview = comparing ? site : { ...site, theme: draft };
  const editDraft = (next: Theme) => {
    setCompare(false);
    setDraft(next);
  };
  const apply = async () => {
    setCompare(false);
    setSaving(true);
    try {
      await writeWebsiteTheme(site.id, draft);
      mutate((s) => updateSite(s, site.id, { theme: draft }));
      toast.success("Appearance applied to the website");
    } catch {
      toast.error("Could not save the design. Your changes are still here.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <>
      <PageHeader
        title="Website appearance"
        description="Preview changes across your site before applying them."
        actions={
          <>
            <Button
              variant="outline"
              disabled={!changed || saving}
              onClick={() => editDraft(site.theme)}
            >
              Discard
            </Button>
            <Button disabled={!changed || saving} onClick={apply}>
              {saving ? "Applying…" : "Apply to website"}
            </Button>
          </>
        }
      />
      <nav
        aria-label="Design settings"
        className="mb-5 flex flex-wrap gap-1 rounded-xl border bg-muted/50 p-1"
      >
        {designTabs.map((tab) => (
          <Link
            key={tab.id}
            to="/cms/$siteSlug/appearance"
            params={params}
            hash={tab.id}
            resetScroll={false}
            aria-current={part === tab.id ? "page" : undefined}
            className={cn(
              "flex-1 whitespace-nowrap rounded-lg px-3 py-2.5 text-center text-sm font-medium text-muted-foreground hover:text-foreground",
              part === tab.id && "bg-card text-foreground shadow-sm",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div className="min-w-0 rounded-xl border bg-card p-5 shadow-soft">
          {part === "theme" ? (
            <>
              <ThemeEditor theme={draft} onChange={editDraft} />
              {template ? (
                <Button
                  className="mt-6"
                  variant="outline"
                  onClick={() => editDraft(resetTheme(template.theme, draft))}
                >
                  Reset theme only
                </Button>
              ) : null}
            </>
          ) : template ? (
            <DesignEditor
              siteId={site.id}
              media={media}
              part={part}
              theme={draft}
              kit={template.kit}
              change={editDraft}
              pages={state.pages.filter((page) => page.siteId === site.id)}
              boutique={isBoutique(template.id)}
            />
          ) : (
            <p>Loading template…</p>
          )}
          {part !== "theme" ? (
            <div className="mt-5 flex flex-wrap gap-4 border-t pt-4 text-sm font-medium text-brand">
              {part === "contact" ? (
                <Link to="/cms/$siteSlug/forms" params={params}>
                  Edit fields and messages
                </Link>
              ) : (
                <Link to="/cms/$siteSlug/navigation" params={params}>
                  Edit navigation and footer content
                </Link>
              )}
              {part !== "footer" ? (
                <Link to="/cms/$siteSlug/pages" params={params}>
                  {part === "contact" ? "Edit contact section" : "Edit logo and name"}
                </Link>
              ) : null}
              {changed ? (
                <p className="w-full text-xs text-muted-foreground">
                  Apply your design before leaving Appearance to keep your changes.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="min-w-0 self-start lg:sticky lg:top-20">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">
              {comparing ? "Saved appearance" : changed ? "Draft preview" : "Live preview"}
            </h2>
            <Button
              size="sm"
              variant="outline"
              disabled={!changed}
              aria-pressed={comparing}
              onClick={() => setCompare(!compare)}
            >
              {comparing ? "View draft" : "Compare saved"}
            </Button>
          </div>
          <DesignPreview site={preview} state={state} part={part} />
        </div>
      </div>
    </>
  );
}

function Appearance() {
  const { siteSlug } = Route.useParams();
  const { site } = useSiteData(siteSlug);
  return site ? <Editor key={site.id} site={site} /> : null;
}
