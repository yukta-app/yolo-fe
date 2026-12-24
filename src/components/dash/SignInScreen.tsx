import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { BrandMark } from "./Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiPost, signInError } from "@/lib/api";

export const SIGN_IN_TAGLINE = "Build and manage your websites in one place.";

function SignInBrand() {
  return (
    <div className="flex items-center gap-3 text-sm font-semibold tracking-tight">
      <BrandMark className="[--sidebar-accent:#232a23] [--sidebar-foreground:#fff6e6]" />
      Yolo CMS
    </div>
  );
}

export function SignInLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh bg-[#fbf7ef] text-[#232a23] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="m-4 mr-0 hidden min-h-[36rem] flex-col overflow-hidden rounded-3xl bg-[#e1e8d8] bg-[radial-gradient(ellipse_at_45%_35%,#f7f0d9_0%,transparent_70%)] p-8 lg:flex xl:p-10">
        <SignInBrand />
        <div className="flex flex-1 flex-col items-center justify-center gap-8 py-8 text-center">
          <img
            src="/undraw_building-websites_k2zp.svg"
            alt=""
            width={876}
            height={661}
            className="h-auto w-full max-w-[29rem]"
          />
          <p className="max-w-md font-display text-4xl leading-tight text-balance text-[#253a2d] xl:text-5xl">
            {SIGN_IN_TAGLINE}
          </p>
        </div>
      </div>
      <div className="flex flex-col px-6 py-7 sm:px-12 lg:px-14 lg:py-10 xl:px-20">
        <div className="lg:hidden"><SignInBrand /></div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center pt-14 pb-12 sm:pt-20 lg:py-20">
          <h1 className="font-display text-5xl leading-[0.98] tracking-tight text-balance sm:text-6xl">
            Welcome to Yolo CMS
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#586157] sm:text-lg lg:hidden">
            {SIGN_IN_TAGLINE}
          </p>
          <div className="mt-9">{children}</div>
        </div>
      </div>
    </main>
  );
}

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  async function signOut() {
    if (busy) return;
    setBusy(true);
    try {
      await apiPost("/session/logout", {});
      window.location.reload();
    } catch {
      setBusy(false);
      toast.error("Couldn’t sign out. Try again.");
    }
  }

  return <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={signOut}>Sign out</Button>;
}

export function SignInScreen({ checking = false, message, canSignOut = false }: {
  checking?: boolean;
  message?: string;
  canSignOut?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const passwordId = useId();
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checking || busy) return;
    const form = new FormData(event.currentTarget);
    const email = form.get("email");
    const password = form.get("password");
    if (typeof email !== "string" || typeof password !== "string") return;
    setError("");
    setBusy(true);
    try {
      await apiPost("/session/login", { email, password });
      window.location.reload();
    } catch (error) {
      setBusy(false);
      setError(signInError(error));
    }
  }

  return (
    <SignInLayout>
      <form aria-label="Sign in" aria-busy={busy} onSubmit={signIn} className="space-y-5">
        <label className="block space-y-2 text-sm font-semibold">
          <span>Email address</span>
          <Input className="h-12 rounded-xl border-[#dbd8cb] bg-white px-4 font-normal" type="email" name="email"
            placeholder="you@example.com" autoComplete="username" required />
        </label>
        <div className="space-y-2 text-sm font-semibold">
          <label htmlFor={passwordId} className="block">Password</label>
          <div className="relative">
            <Input className="h-12 rounded-xl border-[#dbd8cb] bg-white px-4 pr-12 font-normal" type={visible ? "text" : "password"}
              id={passwordId} name="password" autoComplete="current-password" maxLength={256} required />
            <button type="button" aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(current => !current)}
              className="absolute inset-y-0 right-1 my-1 grid w-10 place-items-center rounded-lg text-[#536057] hover:bg-[#f2f0e7] focus-visible:outline-2 focus-visible:outline-offset-1">
              {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>
        {error ? <p role="alert" className="text-sm text-red-800">{error}</p> : null}
        {!error && message ? <p role="status" className="text-sm text-[#586157]">{message}</p> : null}
        <Button type="submit" disabled={checking || busy}
          className="h-12 w-full justify-between rounded-xl bg-[#243a2c] px-4 text-[#fff9ed] hover:bg-[#324c3b]">
          {busy ? "Signing in…" : "Sign in"}<ArrowRight aria-hidden="true" />
        </Button>
        {canSignOut ? <SignOutButton /> : null}
      </form>
    </SignInLayout>
  );
}
