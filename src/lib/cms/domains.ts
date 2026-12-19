import type { CmsState, DomainVerification, Website } from "./types";

export function normalizeDomain(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
}

export function verificationToken(siteId: string): string {
  return `yolo-verify-${siteId}`;
}

export function verificationTxtName(domain: string): string {
  return `_yolo.${normalizeDomain(domain)}`;
}

export function verificationFor(site: Website): DomainVerification {
  const domain = normalizeDomain(site.customDomain);
  return {
    token: verificationToken(site.id),
    txtName: verificationTxtName(domain),
    status: "unverified",
    verifiedAt: "",
  };
}

export function resolveSiteByHost(state: CmsState, host: string): Website | undefined {
  const normalized = normalizeDomain(host);
  return state.websites.find((site) => (
    site.customDomain !== ""
    && normalizeDomain(site.customDomain) === normalized
    && site.domainVerification?.status === "verified"
  ));
}

export function publicPathForSite(site: Website, pathname: string): string {
  if (pathname === "/" || pathname === "") return `/sites/${site.slug}/`;
  return `/sites/${site.slug}${pathname}`;
}
