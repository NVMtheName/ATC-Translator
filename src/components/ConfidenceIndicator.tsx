import { cn } from "@/lib/utils";
import { Gauge } from "lucide-react";

interface Props {
  value: number;
}

export function ConfidenceIndicator({ value }: Props) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  const tone =
    pct >= 90
      ? "text-accent"
      : pct >= 75
      ? "text-primary"
      : pct >= 55
      ? "text-amber"
      : "text-danger";
  const bar =
    pct >= 90
      ? "bg-accent"
      : pct >= 75
      ? "bg-primary"
      : pct >= 55
      ? "bg-amber"
      : "bg-danger";

  const segments = 20;
  const filled = Math.round((pct / 100) * segments);

  return (
    <section className="panel p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Gauge className={cn("h-4 w-4", tone)} />
          <span className="label-primary">PARSER CONFIDENCE</span>
        </div>
        <span className={cn("font-mono text-sm tabular-nums", tone)}>{pct}%</span>
      </div>
      <div className="mt-2 flex items-center gap-[3px]">
        {Array.from({ length: segments }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-2 flex-1 rounded-sm",
              i < filled ? bar : "bg-surfaceAlt",
            )}
          />
        ))}
      </div>
      <p className="mt-2 font-mono text-[10px] leading-snug text-muted">
        Derived from recognized field count. NOT a measure of speech-to-text
        accuracy.
      </p>
    </section>
  );
}
