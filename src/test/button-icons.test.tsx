import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import { ButtonIconPicker } from "@/components/dash/ButtonIconPicker";
import { ButtonContent } from "@/components/site/ButtonContent";
import { validDesign } from "@/lib/cms/design";

afterEach(cleanup);
it("finds a Lucide icon outside the shortcuts and renders it before the label", async () => {
  const choose = vi.fn();
  const view = render(
    <ButtonIconPicker icon="none" position="left" choose={choose} place={vi.fn()} />,
  );
  fireEvent.click(screen.getByText("Browse all Lucide icons"));
  fireEvent.change(await screen.findByLabelText("Search Lucide icons"), {
    target: { value: "bike" },
  });
  fireEvent.click(screen.getByRole("button", { name: "bike" }));
  expect(choose).toHaveBeenCalledWith("bike");
  expect(validDesign({ contact: { actionIcon: "bike" } })).toBe(true);
  view.rerender(
    <ButtonContent icon="bike" position="left">
      Ride
    </ButtonContent>,
  );
  await waitFor(() =>
    expect(screen.getByText("Ride").firstElementChild?.querySelector("svg")).toBeInTheDocument(),
  );
});
