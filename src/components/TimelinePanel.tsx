"use client";

import { History, Radio } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ParsedClearance } from "@/lib/types";

export interface HistoryEntry {
  id: string;
  at: Date;
  source: "scenario" | "manual";
  label: string;
  transcript: string;
  parsed: ParsedClearance;
}

interface Props {
  entries: HistoryEntry[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

const KIND_STYLE: Record<ParsedClearance["kind"], string> = {
  taxi: "border-primary/50 text-primary",
  runway_crossing: "border-amber/60 text-amber",
  departure: "border-accent/60 text-accent",
  unknown: "border-border text-muted",
};

const KIND_LABEL: Record<ParsedClearance["kind"], string> = {
  taxi: "TAXI",
  runway_crossing: "CROSS",
  departure: "DEP",
  unknown: "???",
};

export function TimelinePanel({ entries, activeId, onSelect }: Props) {
  return (
    <section className="panel flex h-full flex-col">
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-primary" />
          <span className="label-primary">TRANSMISSION LOG</span>
        </div>
        <span className="label">LAST {Math.min(entries.length, 5)} / 5</span>
      </div>
      <ul className="scroll-thin flex-1 divide-y divide-border/60 overflow-auto">
        {entries.length === 0 && (
          <li className="p-4 text-center font-mono text-xs text-muted">
            No transmissions yet.
          </li>
        )}
        {entries.map((e) => {
          const active = e.id === activeId;
          return (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => onSelect(e.id)}
                className={cn(
                  "group flex w-full items-start gap-3 px-3 py-2 text-left transition",
                  active
                    ? "bg-primary/10"
                    : "hover:bg-surfaceAlt/70",
                )}
              >
                <div className="flex w-10 shrink-0 flex-col items-center pt-0.5">
                  <Radio
                    className={cn(
                      "h-3.5 w-3.5",
                      active ? "text-primary" : "text-muted",
                    )}
                  />
                  <span className="mt-1 font-mono text-[10px] text-muted tabular-nums">
                    {formatTime(e.at)}
                  </span>
                </div>
                <div className="min-w-0 grow">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded border px-1.5 py-0.5 font-mono text-[10px] tracking-wider",
                        KIND_STYLE[e.parsed.kind],
                      )}
                    >
                      {KIND_LABEL[e.parsed.kind]}
                    </span>
                    <span className="truncate font-mono text-xs text-foreground">
                      {e.parsed.callsign ?? "—"}
                    </span>
                    {e.source === "manual" && (
                      <span className="chip text-muted">MANUAL</span>
                    )}
                  </div>
                  <div className="mt-1 truncate font-mono text-[11px] text-muted">
                    {e.transcript}
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function formatTime(d: Date) {
  const h = d.getHours().toString().padStart(2, "0");
  const m = d.getMinutes().toString().padStart(2, "0");
  const s = d.getSeconds().toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
}
