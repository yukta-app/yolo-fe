import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { contactForm } from "@/lib/cms/contact-form";
import { SEED } from "@/lib/cms/seed";
import { makeSection } from "@/lib/cms/sections";

afterEach(cleanup);

it("renders a four-field contact preset and honors the saved form selection", () => {
  const site = SEED.websites[0];
  const page = SEED.pages.find((item) => item.siteId === site?.id);
  if (!site || !page) throw new Error("Missing website fixture");
  const form = contactForm(site, "contact-test");
  const section = makeSection("contact-form", "contact", { formId: form.id });
  const view = render(
    <SiteRenderer
      site={site}
      page={{ ...page, sections: [section] }}
      state={{ ...SEED, forms: [form] }}
      mode="preview"
    />,
  );
  expect(screen.getByLabelText(/Name/)).toBeRequired();
  expect(screen.getByLabelText(/Email/)).toHaveAttribute("type", "email");
  expect(screen.getByLabelText("Phone number")).toHaveAttribute("type", "tel");
  expect(screen.getByLabelText("Phone number")).not.toBeRequired();
  expect(screen.getByLabelText(/Message/).tagName).toBe("TEXTAREA");
  const custom = { ...form, fields: form.fields.filter((field) => field.type !== "phone") };
  view.rerender(
    <SiteRenderer
      site={site}
      page={{ ...page, sections: [section] }}
      state={{ ...SEED, forms: [custom] }}
      mode="preview"
    />,
  );
  expect(screen.queryByLabelText("Phone number")).toBeNull();
});
