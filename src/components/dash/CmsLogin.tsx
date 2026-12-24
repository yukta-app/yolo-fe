import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

import { SignInLayout, SignInScreen, SignOutButton } from "./SignInScreen";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Button } from "@/components/ui/button";
import { ApiError, apiGet } from "@/lib/api";
import { demoMode } from "@/lib/auth";
import { fetchWebsites, isUser } from "@/lib/cms/api";
import type { Website } from "@/lib/cms/types";

type Access =
  | { status: "checking" | "signed-out" | "failed" }
  | { status: "websites"; websites: Website[] };

export function CmsLogin() {
  const navigate = useNavigate();
  const [access, setAccess] = useState<Access>({ status: "checking" });

  useEffect(() => {
    if (demoMode) return;
    let active = true;
    async function openDashboard() {
      const account = await apiGet("/session");
      if (!active) return;
      if (!isUser(account)) {
        setAccess({ status: "signed-out" });
        return;
      }
      if (account.role === "Super Admin") {
        await navigate({ to: "/admin", replace: true });
        return;
      }
      const websites = (await fetchWebsites()).filter(website => account.siteIds.includes(website.id));
      if (!active) return;
      const website = websites[0];
      if (websites.length === 1 && website) {
        await navigate({ to: "/cms/$siteSlug", params: { siteSlug: website.slug }, replace: true });
      } else {
        setAccess({ status: "websites", websites });
      }
    }
    openDashboard().catch((error: unknown) => {
      if (active) setAccess({ status: error instanceof ApiError && error.status === 401 ? "signed-out" : "failed" });
    });
    return () => { active = false; };
  }, [navigate]);

  if (demoMode) return (
    <SignInLayout>
      <Button asChild className="h-12 w-full justify-between rounded-xl">
        <Link to="/admin">Open demo dashboard<ArrowRight aria-hidden="true" /></Link>
      </Button>
    </SignInLayout>
  );

  if (access.status === "failed") return (
    <SignInLayout>
      <p role="alert" className="mb-4 text-sm">Couldn’t open your dashboard.</p>
      <Button type="button" onClick={() => window.location.reload()}>Try again</Button>
      <SignOutButton />
    </SignInLayout>
  );

  if (access.status === "websites") return (
    <SignInLayout>
      <h2 className="text-base font-semibold">Your websites</h2>
      {access.websites.length > 0 ? (
        <ul className="my-4 space-y-2">
          {access.websites.map(website => (
            <li key={website.id}>
              <Button asChild variant="outline" className="h-auto min-h-11 w-full justify-between rounded-lg py-2 text-left whitespace-normal">
                <Link to="/cms/$siteSlug" params={{ siteSlug: website.slug }}>
                  {website.name}<ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      ) : <p className="my-4 text-sm text-[#586157]">Your account has no websites assigned.</p>}
      <SignOutButton />
    </SignInLayout>
  );

  return access.status === "checking" ? <LoadingScreen message="Checking your session…" /> : <SignInScreen />;
}
