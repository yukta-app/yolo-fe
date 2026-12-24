import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { WebsitePhoto } from "@/components/dash/WebsitePhoto";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("rejects unsupported files and previews a selected logo until removal", () => {
  const change = vi.fn();
  const revoke = vi.fn();
  vi.stubGlobal("URL", { createObjectURL: () => "blob:logo", revokeObjectURL: revoke });
  const { rerender } = render(<WebsitePhoto label="Header logo" file={null} change={change} />);
  const input = screen.getByLabelText("Header logo");
  fireEvent.change(input, {
    target: { files: [new File(["bad"], "x.pdf", { type: "application/pdf" })] },
  });
  expect(screen.getByRole("alert")).toBeVisible();
  expect(change).not.toHaveBeenCalled();
  const logo = new File(["photo"], "logo.png", { type: "image/png" });
  fireEvent.drop(screen.getByRole("button", { name: "Choose Header logo" }), {
    dataTransfer: { files: [logo] },
  });
  expect(change).toHaveBeenCalledWith(logo);
  rerender(<WebsitePhoto label="Header logo" file={logo} change={change} />);
  expect(screen.getByAltText("Header logo preview")).toHaveAttribute("src", "blob:logo");
  fireEvent.click(screen.getByRole("button", { name: "Remove Header logo" }));
  expect(change).toHaveBeenCalledWith(null);
  rerender(<WebsitePhoto label="Header logo" file={null} change={change} />);
  expect(revoke).toHaveBeenCalledWith("blob:logo");
});
