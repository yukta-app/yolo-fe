import { LoaderCircle } from "lucide-react";

export function LoadingScreen({ message = "Loading…" }: { message?: string }) {
  return (
    <div className="grid min-h-svh place-items-center bg-[#fbf7ef] px-6 text-[#253a2d]">
      <div role="status" className="flex flex-col items-center gap-3 text-center text-sm font-medium">
        <LoaderCircle aria-hidden="true" className="size-7 motion-safe:animate-spin" />
        {message}
      </div>
    </div>
  );
}
