import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { SEED } from "@/lib/cms/seed";
import { activeLinkStyles, validDesign, type PartDesign } from "@/lib/cms/design";
import { galleryLayouts, photoTitleStyles } from "@/lib/cms/gallery-layouts";

afterEach(cleanup);

function preview(
  layout: string,
  activeLink: string,
  photoTitleStyle = "viewer",
  header: PartDesign = { headerHover: "lift" },
  titleTypography: Record<string, string> = {},
) {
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
      ...titleTypography,
    },
  }));
  return render(
    <SiteRenderer
      state={SEED}
      site={{
        ...site,
        theme: { ...site.theme, design: { header: { ...header, activeLink } } },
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
  expect(validDesign({ header: { headerHover: "underline" } })).toBe(true);
  expect(validDesign({ header: { headerHover: "unknown" } })).toBe(false);
});

it("renders the underline wipe option on header link labels", () => {
  const settings = { headerHover: "underline", underlineThickness: 3 };
  expect(validDesign({ header: settings })).toBe(true);
  expect(validDesign({ header: { ...settings, underlineThickness: 6 } })).toBe(false);
  const { container } = preview("grid", "underline", "viewer", settings);
  const header = container.querySelector("header");
  expect(header).toHaveAttribute("data-header-hover", "underline");
  expect(header).toHaveStyle({ "--header-underline-thickness": "3px" });
  expect(header?.querySelector("nav .current-page > .site-nav-label")).toHaveTextContent("Gallery");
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

it("applies the chosen typography to photo titles and viewer captions", () => {
  const { container } = preview("grid", "underline", "below", undefined, {
    "style.props.photoTitle.fontFamily": "Georgia",
    "style.props.photoTitle.fontStyle": "italic",
    "style.props.photoTitle.fontWeight": "700",
    "style.props.photoTitle.fontSize": "24",
  });
  const title = container.querySelector(".album-title");
  const photo = title?.closest("button");
  const dialog = container.querySelector("dialog");
  if (!title || !photo || !dialog) throw new Error("Missing gallery title");

  const typography = { fontFamily: "Georgia", fontStyle: "italic", fontWeight: "700", fontSize: "24px" };
  expect(title).toHaveStyle(typography);
  dialog.showModal = vi.fn();
  fireEvent.click(photo);
  expect(dialog.querySelector("figcaption")).toHaveStyle(typography);
});
