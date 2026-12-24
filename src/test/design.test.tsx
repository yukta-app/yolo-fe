import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DesignEditor } from "@/components/dash/DesignEditor";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { isWebsite } from "@/lib/cms/api";
import { validDesign, layouts, type DesignPart, type PartDesign } from "@/lib/cms/design";
import { SEED } from "@/lib/cms/seed";
import type { Theme } from "@/lib/cms/types";

afterEach(cleanup);

function fixture() {
  const site = SEED.websites.find((item) => item.templateId === "golden-hour");
  const template = SEED.templates.find((item) => item.id === site?.templateId);
  const page = SEED.pages.find((item) => item.siteId === site?.id && item.slug === "contact");
  if (!site || !page || !template) throw new Error("Missing contact fixture");
  return { site, template, page };
}

const parts: DesignPart[] = ["header", "contact", "footer"];
it.each(parts)("previews every %s design in isolation", (part) => {
  const { site, page } = fixture();
  for (const { id } of layouts[part]) {
    const theme = {
      ...site.theme,
      design: { [part]: { layout: id, background: "#123456", text: "#ffffff", padding: 30 } },
    };
    expect(isWebsite({ ...site, theme })).toBe(true);
    const view = render(
      <SiteRenderer
        state={SEED}
        page={page}
        site={{ ...site, theme }}
        mode="preview"
        previewPart={part}
      />,
    );
    const node = view.container.querySelector("[data-" + part + "-layout]");
    expect(node).toHaveAttribute("data-" + part + "-layout", id);
    expect(node).toHaveStyle({ "--site-bg": "#123456", "--part-padding": "30px" });
    for (const other of parts.filter((item) => item !== part))
      expect(view.container.querySelector("[data-" + other + "-layout]")).toBeNull();
    view.unmount();
  }
});

it("applies independent designs without replacing contact fields, links or the logo", () => {
  const { site, page } = fixture();
  const theme: Theme = {
    ...site.theme,
    logoUrl: "/cafe.png",
    design: {
      contact: { layout: "panel", fieldStyle: "underline", fullButton: true },
      footer: { layout: "compact", showLogo: true, showSocial: false },
      header: { layout: "classic", actionLabel: "Find a table", logoHeight: 60 },
    },
  };
  const { container } = render(
    <SiteRenderer state={SEED} page={page} site={{ ...site, theme }} mode="preview" />,
  );
  expect(screen.getByText("Find a table")).toBeVisible();
  expect(container.querySelector("header img")).toHaveStyle({ height: "60px" });
  expect(container.querySelector("footer img")).toHaveAttribute("src", "/cafe.png");
  expect(container.querySelector("footer nav")).toBeInTheDocument();
  expect(screen.getByLabelText("Phone number")).toHaveAttribute("type", "tel");
  expect(container.querySelector("[data-input-style=underline] form button")).toHaveClass("w-full");
});

it("updates only the selected part and supports individual reset", () => {
  const { site, template } = fixture();
  const change = vi.fn();
  const theme: Theme = {
    ...site.theme,
    design: { footer: { layout: "compact" }, contact: { layout: "stacked", accent: "#bbddcc" } },
  };
  render(
    <DesignEditor
      siteId={site.id}
      media={[]}
      part="contact"
      theme={theme}
      kit={template.kit}
      change={change}
      pages={[]}
      boutique
    />,
  );
  fireEvent.click(screen.getByText("Panel"));
  expect(change).toHaveBeenLastCalledWith({
    ...theme,
    design: { footer: theme.design?.footer, contact: { layout: "panel", accent: "#bbddcc" } },
  });
  fireEvent.click(screen.getByText("Reset design"));
  expect(change).toHaveBeenLastCalledWith({ ...theme, design: { footer: theme.design?.footer } });
  expect(validDesign({ contact: { layout: "classic" } })).toBe(false);
  expect(validDesign({ footer: { padding: -1 } })).toBe(false);
});

it.each(layouts.footer)("supports independent footer logos in $label", ({ id }) => {
  const { site, page } = fixture();
  for (const logoPosition of ["top", "brand", "inline", "bottom"] satisfies NonNullable<
    import("@/lib/cms/design").PartDesign["logoPosition"]
  >[]) {
    const theme: Theme = {
      ...site.theme,
      logoUrl: "/header.png",
      design: {
        footer: {
          layout: id,
          logoUrl: "/footer.png",
          showLogo: true,
          logoPosition,
          logoHeight: 72,
          logoAlign: "right",
        },
      },
    };
    expect(isWebsite({ ...site, theme })).toBe(true);
    const view = render(
      <SiteRenderer site={{ ...site, theme }} state={SEED} page={page} mode="preview" />,
    );
    expect(view.container.querySelector("header img")).toHaveAttribute("src", "/header.png");
    const logo = view.container.querySelector("footer img");
    expect(logo).toHaveAttribute("src", "/footer.png");
    expect(logo).toHaveStyle({ height: "72px" });
    expect(logo?.parentElement).toHaveAttribute("data-logo-position", logoPosition);
    expect(logo?.parentElement).toHaveClass("justify-end");
    if (logoPosition === "inline") {
      expect(logo?.parentElement).toHaveClass("flex", "items-center");
      expect(logo?.nextElementSibling).toHaveTextContent(site.name);
    }
    expect(view.container.querySelectorAll("footer img")).toHaveLength(1);
    view.unmount();
  }
});

it("links the header button to the chosen page on desktop and mobile", () => {
  const { site, page } = fixture();
  const visit = { ...page, id: "visit-id", slug: "visit-us", title: "Visit Us" };
  const header: PartDesign = {
    layout: "classic",
    actionIcon: "map-pin",
    actionIconPosition: "right",
    actionPageId: visit.id,
    actionLabel: visit.title,
  };
  expect(validDesign({ header })).toBe(true);
  const navigate = vi.fn();
  render(
    <SiteRenderer
      state={{ ...SEED, pages: [...SEED.pages, visit] }}
      page={page}
      site={{ ...site, theme: { ...site.theme, design: { header } } }}
      mode="preview"
      previewPart="header"
      onNavigate={navigate}
    />,
  );
  fireEvent.click(screen.getByLabelText("Open menu"));
  const buttons = screen.getAllByText("Visit Us");
  expect(buttons).toHaveLength(2);
  for (const button of buttons) {
    expect(button.lastChild?.nodeName).toBe("svg");
    expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(button);
    expect(navigate).toHaveBeenLastCalledWith("visit-us");
  }
});
