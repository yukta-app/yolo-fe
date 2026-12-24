# YOLO CMS frontend

## Vercel frontend with a Render backend

1. Import the `yolo-fe` repository into Vercel. If importing a combined repository, choose `yolo-fe` as the root directory.
2. Select Node.js 24.x and leave the output directory override off. The checked-in `vercel.json` installs dependencies with npm and builds the Nitro Vercel preset. The generated `.vercel/output` includes static assets and the server function for SSR, server actions and the same-origin API proxy.
3. Set `BACKEND_API_URL=https://your-api.onrender.com/api` in Vercel's production environment. Replace the example with the Render service URL. Keep JWT, database and Cloudinary secrets on Render.
4. Deploy. The build uses Vercel's production hostname or the preview deployment hostname. To use a different dashboard domain, set `VITE_PLATFORM_HOST` to its hostname without protocol or path and rebuild.
5. On Render, set `DASHBOARD_ORIGIN=https://your-dashboard.vercel.app` to the exact production origin without a trailing slash. Set `PUBLIC_API_URL=https://your-api.onrender.com/api`, `API_HOST=0.0.0.0` and `NODE_ENV=production`. Redeploy Render.
6. Sign in on the production domain, refresh a dashboard page, save an edit and sign out. Browser requests to `/api/session` should stay on the frontend host. Preview origins cannot make authenticated changes against a backend configured for the production origin.

Uploads pass through the server function. Keep the total multipart request below the [Vercel Functions payload limit](https://vercel.com/docs/functions/limitations).

## Local development

Use Node 24, run `npm ci`, copy `.env.example` to `.env`, and run `npm run dev`. Set the backend dashboard origin to the local frontend origin. The local API defaults to `http://localhost:4010/api`.

Run `npm run lint`, `npm test`, and `npm run build` to verify changes. To build for Vercel locally, run `NITRO_PRESET=vercel npm run build`.
