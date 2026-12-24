import type { UserRole } from "@/lib/cms/types";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { demoMode } from "@/lib/auth";
import { ApiError, apiGet } from "@/lib/api";
import { isUser } from "@/lib/cms/api";
import { getCmsState, syncSiteData, syncWebsites } from "@/lib/cms/store";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Button } from "@/components/ui/button";
import { SignInLayout, SignInScreen, SignOutButton } from "./SignInScreen";

type Access =
  | { status: "checking" | "signed-out" | "denied" | "failed" }
  | { status: "ready"; role: UserRole; name: string };

const RoleContext = createContext<UserRole>("Viewer");
export function useRole() {
  return useContext(RoleContext);
}

export function SessionGate({ children, slug }: { children: ReactNode; slug?: string }) {
  const [access, setAccess] = useState<Access>({ status: "checking" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (demoMode) return;
    let active = true;
    async function check() {
      const account = await apiGet("/session");
      if (!active) return;
      if (!isUser(account)) {
        setAccess({ status: "signed-out" });
        return;
      }
      if (!slug && account.role !== "Super Admin") {
        setAccess({ status: "denied" });
        return;
      }
      await syncWebsites();
      if (!active) return;
      const site = slug ? getCmsState().websites.find((website) => website.slug === slug) : undefined;
      if (account.role !== "Super Admin" && (!site || !account.siteIds.includes(site.id))) {
        setAccess({ status: "denied" });
        return;
      }
      if (site) await syncSiteData(site.id);
      if (active) setAccess({ status: "ready", role: account.role, name: account.name });
    }
    check().catch((error: unknown) => {
      if (active) setAccess({ status: error instanceof ApiError && error.status === 401 ? "signed-out" : "failed" });
    });
    return () => {
      active = false;
    };
  }, [slug, attempt]);
  if (demoMode)
    return (
      <>
        <div className="bg-amber-100 p-1 text-center text-xs text-amber-950">Local demo · Changes are temporary</div>
        <RoleContext.Provider value="Super Admin">{children}</RoleContext.Provider>
      </>
    );

  if (access.status === "checking") return <LoadingScreen message={slug ? "Loading your website…" : "Loading data…"} />;
  if (access.status === "failed")
    return (
      <SignInLayout>
        <p role="alert" className="mb-4 text-sm">Couldn’t load {slug ? "this website" : "the dashboard"}.</p>
        <Button type="button" onClick={() => {
          setAccess({ status: "checking" });
          setAttempt(current => current + 1);
        }}>Try again</Button>
      </SignInLayout>
    );
  if (access.status === "ready")
    return (
      <>
        <div className="flex items-center justify-end gap-3 border-b px-4 text-xs">
          {access.name}
          <SignOutButton />
        </div>
        <RoleContext.Provider value={access.role}>{children}</RoleContext.Provider>
      </>
    );
  return (
    <SignInScreen message={access.status === "denied" ? "This account does not have access." : ""}
      canSignOut={access.status === "denied"} />
  );
}
