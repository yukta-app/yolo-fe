import type { UserRole } from "@/lib/cms/types";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { demoMode } from "@/lib/auth";
import { apiGet } from "@/lib/api";
import { fetchWebsites, isUser } from "@/lib/cms/api";
import { SignInScreen, SignOutButton } from "./SignInScreen";

const RoleContext = createContext<UserRole>("Viewer");
export function useRole() {
  return useContext(RoleContext);
}

export function SessionGate({ children, slug }: { children: ReactNode; slug?: string }) {
  const [status, setStatus] = useState("Checking access…");
  const [role, setRole] = useState<UserRole>("Viewer");
  const [name, setName] = useState("");
  useEffect(() => {
    if (demoMode) return;
    let active = true;
    async function check() {
      try {
        const account = await apiGet("/session");
        if (!isUser(account)) throw new Error("Access denied");
        const allowed =
          account.role === "Super Admin" ||
          (slug && (await fetchWebsites()).some((site) => site.slug === slug && account.siteIds.includes(site.id)));
        if (active && allowed) {
          setRole(account.role);
          setName(account.name);
          setStatus("ready");
        } else if (active) setStatus("This account does not have access.");
      } catch {
        if (active) setStatus("");
      }
    }
    check().catch(() => setStatus("Unable to check access."));
    return () => {
      active = false;
    };
  }, [slug]);
  if (demoMode)
    return (
      <>
        <div className="bg-amber-100 p-1 text-center text-xs text-amber-950">Local demo · Changes are temporary</div>
        <RoleContext.Provider value="Super Admin">{children}</RoleContext.Provider>
      </>
    );

  if (status === "ready")
    return (
      <>
        <div className="flex items-center justify-end gap-3 border-b px-4 text-xs">
          {name}
          <SignOutButton />
        </div>
        <RoleContext.Provider value={role}>{children}</RoleContext.Provider>
      </>
    );
  return (
    <SignInScreen checking={status === "Checking access…"} message={status}
      canSignOut={status === "This account does not have access."} />
  );
}
