import { createFileRoute } from "@tanstack/react-router";

import { normalizeDomain, verificationTxtName } from "@/lib/cms/domains";

export const Route = createFileRoute("/api/domains/verify")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const payload: unknown = await request.json();
        if (!isObject(payload)) {
          return Response.json({ verified: false, message: "Invalid request." }, { status: 400 });
        }
        const domain = typeof payload["domain"] === "string" ? normalizeDomain(payload["domain"]) : "";
        const token = typeof payload["token"] === "string" ? payload["token"].trim() : "";
        if (!domain || !token) {
          return Response.json({ verified: false, message: "Domain and token are required." }, { status: 400 });
        }
        try {
          const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(verificationTxtName(domain))}&type=TXT`;
          const response = await fetch(url, { headers: { accept: "application/dns-json" } });
          if (!response.ok) {
            return Response.json({ verified: false, message: "DNS lookup failed. Add the TXT record and try again." }, { status: 502 });
          }
          const dns: unknown = await response.json();
          const records = txtRecords(dns);
          return Response.json({ verified: records.some((record) => record.includes(token)), records });
        } catch {
          return Response.json({ verified: false, message: "DNS lookup is unavailable right now." }, { status: 502 });
        }
      },
    },
  },
});

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function txtRecords(value: unknown): string[] {
  if (!isObject(value) || !Array.isArray(value["Answer"])) return [];
  return value["Answer"].flatMap((answer: unknown) => {
    if (!isObject(answer) || answer["type"] !== 16 || typeof answer["data"] !== "string") return [];
    return [answer["data"].replace(/^"|"$/g, "")];
  });
}
