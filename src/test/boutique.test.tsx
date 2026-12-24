import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { SEED } from "@/lib/cms/seed";

afterEach(cleanup);

describe.each(["golden-hour", "linen-house"])("%s café preview", (templateId) => {
  function preview(slug: string, editing = false) {
    const site = SEED.websites.find((item) => item.templateId === templateId);
    const page = SEED.pages.find((item) => item.siteId === site?.id && item.slug === slug);
    if (!site || !page) throw new Error("Missing café preview");
    const onNavigate = vi.fn();
    render(
      <SiteRenderer
        state={SEED}
        site={site}
        page={page}
        editing={editing}
        mode="preview"
        onNavigate={onNavigate}
      />,
    );
    return onNavigate;
  }
  it("connects the hero to the editor and preview navigation", () => {
    const navigate = preview("home", true);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute("data-editor-id");
    fireEvent.click(screen.getByText("Explore Our Menu"));
    expect(navigate).toHaveBeenCalledWith("menu");
    fireEvent.click(screen.getByText("Discover Our Space", { selector: "button" }));
    expect(navigate).toHaveBeenCalledWith("gallery");
  });
  it("filters the actual menu records", () => {
    preview("menu");
    fireEvent.click(screen.getByRole("button", { name: "Coffee" }));
    expect(screen.getByText("Flat White")).toBeVisible();
    expect(screen.queryByText("Butter Croissant")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(screen.getByText("Unavailable")).toBeVisible();
  });
  it("uses album fields and preserves photo editing", () => {
    preview("gallery", true);
    fireEvent.click(screen.getByRole("button", { name: "Food & Drinks" }));
    expect(document.querySelectorAll(".boutique-album button[data-editor-id]")).toHaveLength(2);
  });
});
