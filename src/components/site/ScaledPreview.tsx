import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Renders its children at a fixed design width and scales them down to fit the frame. */
export function ScaledPreview({ width, className, children }: { width: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / width);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width]);
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)} aria-hidden="true">
      <div
        inert
        className="pointer-events-none absolute left-0 top-0 origin-top-left"
        style={{ width, height: scale ? `${100 / scale}%` : "100%", transform: `scale(${scale})`, visibility: scale ? "visible" : "hidden" }}
      >
        {children}
      </div>
    </div>
  );
}
