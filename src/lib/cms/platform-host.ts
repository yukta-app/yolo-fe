// The public production alias can differ from Vercel's generated deployment URL.
const dashboardHosts = new Set(["yolo-fe-zeta.vercel.app", "localhost", "127.0.0.1", "[::1]"]);

export function isDashboardHost(hostname: string, configured?: string) {
  const host = hostname.toLowerCase();
  if (dashboardHosts.has(host)) return true;
  const platform = configured?.trim() || "yolo.app";
  try {
    const url = new URL(platform.includes("://") ? platform : "https://" + platform);
    return host === url.hostname || host === "www." + url.hostname;
  } catch {
    return false;
  }
}
