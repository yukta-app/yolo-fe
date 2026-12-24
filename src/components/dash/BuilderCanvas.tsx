import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import { DeviceToggle, DEVICE_WIDTH, type Device } from "./DeviceToggle";

export function BuilderCanvas({
  children,
  controls,
  drop,
}: {
  children: ReactNode;
  controls?: ReactNode;
  drop: (event: DragEvent, before?: string) => void;
}) {
  const [device, setDevice] = useState<Device>("desktop");
  const [available, setAvailable] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setAvailable(entry.contentRect.width);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const width = DEVICE_WIDTH[device];
  const scale = Math.min(1, (available || width) / width);
  return (
    <div className="min-w-0 self-start overflow-hidden rounded-xl border bg-muted/30 shadow-soft xl:sticky xl:top-20">
      <div data-visual-controls className="flex flex-wrap items-center justify-between gap-2 border-b bg-card px-3 py-2">
        <DeviceToggle value={device} onChange={setDevice} />
        {controls}
        <span className="text-xs tabular-nums text-muted-foreground">
          {width}px · {Math.round(scale * 100)}%
        </span>
      </div>
      <div
        data-builder-scroll
        ref={frame}
        className="max-h-[calc(100dvh-15rem)] min-h-52 overflow-auto"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          const target = event.target instanceof Element ? event.target.closest("[data-section-id]") : null;
          drop(event, target?.getAttribute("data-section-id") ?? undefined);
        }}
      >
        <div className="mx-auto bg-white" style={{ width, zoom: scale }}>
          {children}
        </div>
      </div>
      <p className="border-t p-2 text-center text-xs text-muted-foreground">
        Select a section to edit it, or drag a new section here.
      </p>
    </div>
  );
}
