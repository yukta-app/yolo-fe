import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { SEED } from "@/lib/cms/seed";
import { activeLinkStyles, validDesign } from "@/lib/cms/design";
import { galleryLayouts, photoTitleStyles } from "@/lib/cms/gallery-layouts";

afterEach(cleanup);

function preview(layout: string, activeLink: string, photoTitleStyle = "viewer") {
  const site = SEED.websites.find((item) => item.templateId === "golden-hour");
  const page = SEED.pages.find((item) => item.siteId === site?.id && item.slug === "gallery");
  if (!site || !page) throw new Error("Missing gallery fixture");
  const sections = page.sections.map((section) => ({
    ...section,
    props: {
      ...section.props,
      galleryLayout: layout,
      photoTitleStyle,
      photoHover: "tilt",
      galleryEntrance: "fade",
    },
  }));
  return render(
    <SiteRenderer
      state={SEED}
      site={{
        ...site,
        theme: { ...site.theme, design: { header: { activeLink, headerHover: "lift" } } },
      }}
      page={{ ...page, sections }}
      mode="preview"
    />,
  );
}

it.each(activeLinkStyles)("marks the current desktop and mobile page with $label", ({ id }) => {
  expect(validDesign({ header: { activeLink: id } })).toBe(true);
  const { container } = preview("grid", id);
  const header = container.querySelector("header");
  expect(header).toHaveAttribute("data-active-link", id);
  expect(header).toHaveAttribute("data-header-hover", "lift");
  expect(header?.querySelectorAll('nav .current-page[aria-current="page"]')).toHaveLength(1);
  fireEvent.click(screen.getByLabelText("Open menu"));
  expect(header?.querySelectorAll('nav .current-page[aria-current="page"]')).toHaveLength(2);
});

it.each(galleryLayouts)("opens $label photos with the matching caption", ({ id }) => {
  const { container } = preview(id, "underline");
  const photos = container.querySelectorAll('[data-gallery-layout="' + id + '"] button');
  const viewer = container.querySelector("dialog");
  const first = photos[0];
  const second = photos[1];
  if (!viewer || !first || !second) throw new Error("Missing album");
  expect(first.closest("[data-gallery-entrance]")).toHaveAttribute("data-gallery-entrance", "fade");
  expect(first.closest("[data-photo-hover]")).toHaveAttribute("data-photo-hover", "tilt");
  const showModal = vi.fn();
  viewer.showModal = showModal;
  fireEvent.click(first);
  expect(showModal).toHaveBeenCalled();
  expect(viewer.querySelector("figcaption")?.textContent).toBe(first.querySelector("img")?.alt);
  fireEvent.keyDown(viewer, { key: "ArrowRight" });
  expect(viewer.querySelector("figcaption")?.textContent).toBe(second.querySelector("img")?.alt);
});

it("accepts only supported header animations", () => {
  expect(validDesign({ header: { headerHover: "grow" } })).toBe(true);
  expect(validDesign({ header: { headerHover: "unknown" } })).toBe(false);
});

it.each(photoTitleStyles)("applies $label and retains the caption in the viewer", ({ id }) => {
  const { container } = preview("masonry", "underline", id);
  const first = container.querySelector('[data-photo-title="' + id + '"] button');
  const dialog = container.querySelector("dialog");
  if (!first || !dialog) throw new Error("Missing gallery");
  dialog.showModal = vi.fn();
  fireEvent.click(first);
  const caption = dialog.querySelector("figcaption")?.textContent;
  expect(caption).toBeTruthy();
  if (id === "viewer") expect(first.querySelector(".album-title")).toBeNull();
  else expect(first.querySelector(".album-title")?.textContent).toBe(caption);
});
