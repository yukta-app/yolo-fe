import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SectionOutline } from "@/components/dash/SectionOutline";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { SEED } from "@/lib/cms/seed";
import { makeSection } from "@/lib/cms/sections";

afterEach(cleanup);

it("keeps hidden sections editable and restores their content in preview", () => {
  const site = SEED.websites[0];
  const page = SEED.pages.find((item) => item.siteId === site?.id);
  if (!site || !page) throw new Error("Missing preview fixture");
  const section = makeSection("rich-text", "intro", {
    title: "Welcome",
    body: "Our original story",
  });
  const toggle = vi.fn();
  const select = vi.fn();
  const editor = (hidden: boolean) => {
    const sections = [{ ...section, hidden }];
    return (
      <>
        <SectionOutline
          sections={sections}
          selectedId={undefined}
          library={[]}
          onSelect={select}
          onToggle={toggle}
          onInsert={vi.fn()}
          onDrop={vi.fn()}
        />
        <SiteRenderer state={SEED} site={site} page={{ ...page, sections }} mode="preview" />
      </>
    );
  };
  const { rerender } = render(editor(false));
  fireEvent.click(screen.getByRole("button", { name: "Hide Welcome" }));
  expect(toggle).toHaveBeenCalledWith("intro");
  expect(select).not.toHaveBeenCalled();
  rerender(editor(true));
  expect(screen.queryByText("Our original story")).toBeNull();
  expect(screen.getByText("0 visible · 1 hidden")).toBeVisible();
  fireEvent.click(screen.getByTitle("Welcome"));
  expect(select).toHaveBeenCalledWith("intro");
  fireEvent.click(screen.getByRole("button", { name: "Show Welcome" }));
  expect(toggle).toHaveBeenCalledTimes(2);
  rerender(editor(false));
  expect(screen.getByText("Our original story")).toBeVisible();
});

it("searches the section library and inserts the selected block", () => {
  const insert = vi.fn();
  const library = [
    { key: "hero", name: "Hero Banner", build: () => makeSection("hero-banner", "new") },
  ];
  render(
    <SectionOutline
      library={library}
      sections={[]}
      selectedId={undefined}
      onSelect={vi.fn()}
      onToggle={vi.fn()}
      onInsert={insert}
      onDrop={vi.fn()}
    />,
  );
  fireEvent.click(screen.getByText("Add section"));
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "nothing" } });
  expect(screen.queryByText("Hero Banner")).toBeNull();
  fireEvent.change(search, { target: { value: "banner" } });
  fireEvent.click(screen.getByText("Hero Banner"));
  expect(insert).toHaveBeenCalledWith(makeSection("hero-banner", "new"));
});
