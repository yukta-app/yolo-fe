import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

// Keep the dashboard distinct from customer domains on production and preview deployments.
if (process.env["VERCEL"] === "1" && !process.env["VITE_PLATFORM_HOST"]) {
  const host =
    process.env["VERCEL_ENV"] === "production"
      ? process.env["VERCEL_PROJECT_PRODUCTION_URL"] || process.env["VERCEL_URL"]
      : process.env["VERCEL_URL"];
  if (host) process.env["VITE_PLATFORM_HOST"] = host;
}

// Only this production dashboard has a known default backend. An explicit
// BACKEND_API_URL still takes priority at runtime.
if (
  process.env["VERCEL_ENV"] === "production" &&
  process.env["VERCEL_PROJECT_PRODUCTION_URL"] === "yolo-fe-zeta.vercel.app"
) {
  process.env["VITE_API_URL"] ||= "https://yolo-be-twpt.onrender.com/api";
}

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({
      server: { entry: "server" },
    }),
    viteReact(),
    nitro(),
  ],
});
