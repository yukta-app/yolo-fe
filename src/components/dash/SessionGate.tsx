import type { UserRole } from "@/lib/cms/types";
import { createContext, useContext, useEffect, useState, type ReactNode, type FormEvent } from "react";
import { demoMode } from "@/lib/auth";
import { apiGet, apiPost } from "@/lib/api";
import { fetchWebsites, isUser } from "@/lib/cms/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const RoleContext = createContext<UserRole>("Viewer");
export function useRole() {
  return useContext(RoleContext);
}

async function signOut() {
  await apiPost("/session/logout", {});
  window.location.reload();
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
        if (active) setStatus("Sign in with an active Yolo account.");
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
          <Button variant="ghost" size="sm" onClick={signOut}>
            Sign out
          </Button>
        </div>
        <RoleContext.Provider value={role}>{children}</RoleContext.Provider>
      </>
    );
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const email = data.get("email");
    const password = data.get("password");
    if (typeof email !== "string" || typeof password !== "string") return;
    try {
      await apiPost("/session/login", { email, password });
      window.location.reload();
    } catch {
      setStatus("Unable to sign in. Check your email and password.");
    }
  }
  return (
    <main className="mx-auto mt-24 max-w-sm rounded-xl border p-6">
      <h1 className="mb-4 text-xl font-semibold">Yolo CMS</h1>
      <form onSubmit={login} className="space-y-4">
        <p role="status">{status}</p>
        <Input type="email" name="email" placeholder="Email" autoComplete="username" required />
        <Input type="password" name="password" placeholder="Password" autoComplete="current-password" required />
        <Button type="submit">Sign in</Button>
        <Button type="button" variant="ghost" onClick={signOut}>
          Sign out
        </Button>
      </form>
    </main>
  );
}
