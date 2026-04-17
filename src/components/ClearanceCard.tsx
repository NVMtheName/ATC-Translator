import type { ParsedClearance } from "@/lib/types";
import { ClipboardCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  clearance: ParsedClearance;
}

const KIND_LABEL: Record<ParsedClearance["kind"], string> = {
  taxi: "TAXI CLEARANCE",
  runway_crossing: "RUNWAY CROSSING",
  departure: "DEPARTURE CLEARANCE",
  unknown: "CLEARANCE",
};

const KIND_ACCENT: Record<ParsedClearance["kind"], string> = {
  taxi: "text-primary",
  runway_crossing: "text-amber",
  departure: "text-accent",
  unknown: "text-muted",
};

export function ClearanceCard({ clearance }: Props) {
  const rows: Array<[string, React.ReactNode, "warn" | "alert" | undefined]> = [
    ["CALLSIGN", clearance.callsign ?? "—", undefined],
    ["RUNWAY", clearance.runway ?? "—", undefined],
    [
      "TAXI VIA",
      clearance.taxiways.length ? (
        <span className="flex flex-wrap gap-1">
          {clearance.taxiways.map((t) => (
            <span key={t} className="chip border-primary/40 text-primary">
              {t}
            </span>
          ))}
        </span>
      ) : (
        "—"
      ),
      undefined,
    ],
    ["HOLD SHORT", clearance.holdShort ?? "—", clearance.holdShort ? "alert" : undefined],
    [
      "CROSS RUNWAY",
      clearance.runwayCrossing ?? "—",
      clearance.runwayCrossing ? "warn" : undefined,
    ],
    ["HEADING", clearance.heading != null ? `${clearance.heading}°` : "—", undefined],
    [
      "ALTITUDE",
      clearance.altitude != null ? `${clearance.altitude.toLocaleString()} ft` : "—",
      undefined,
    ],
    ["SQUAWK", clearance.squawk ?? "—", undefined],
    ["FREQUENCY", clearance.frequency ?? "—", undefined],
  ];

  return (
    <section className="panel flex h-full flex-col">
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <ClipboardCheck className={cn("h-4 w-4", KIND_ACCENT[clearance.kind])} />
          <span className={cn("label", KIND_ACCENT[clearance.kind])}>
            {KIND_LABEL[clearance.kind]}
          </span>
        </div>
        <span className="chip border-primary/40 text-primary">
          {clearance.callsign ?? "NO C/S"}
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-1.5 p-3">
        {rows.map(([label, value, tone]) => (
          <div
            key={label}
            className={cn(
              "rounded border bg-surfaceAlt/60 px-2.5 py-1.5",
              tone === "alert"
                ? "border-danger/60 bg-danger/10"
                : tone === "warn"
                ? "border-amber/60 bg-amber/10"
                : "border-border/70",
            )}
          >
            <dt className="label">{label}</dt>
            <dd
              className={cn(
                "mt-0.5 font-mono text-sm tabular-nums",
                tone === "alert"
                  ? "text-danger font-semibold"
                  : tone === "warn"
                  ? "text-amber font-semibold"
                  : "text-foreground",
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
