import { expect, it } from "vitest";
import { ApiError, backendUrl, signInError } from "@/lib/api";

it.each([
  "https://backend.example",
  "https://backend.example/",
  "https://backend.example/api/",
  " https://backend.example/api ",
])("normalizes %s to the API root", (value) => {
  expect(backendUrl(value)).toBe("https://backend.example/api");
});
it("only suggests checking credentials on an authentication rejection", () => {
  expect(signInError(new ApiError(401, "/session/login"))).toContain("password");
  for (const status of [403, 404, 429, 500, 502, 504]) {
    expect(signInError(new ApiError(status, "/session/login"))).not.toContain("password");
  }
  expect(signInError(new TypeError("fetch failed"))).not.toContain("password");
});
