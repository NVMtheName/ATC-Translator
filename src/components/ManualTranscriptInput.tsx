"use client";

import { useEffect, useRef, useState } from "react";
import { Keyboard, Plus, RotateCcw } from "lucide-react";
import { parseClearance } from "@/lib/parser";
import type { ParsedClearance } from "@/lib/types";

interface Props {
  onLiveParse: (parsed: ParsedClearance | null, text: string) => void;
  onCommit: (text: string, parsed: ParsedClearance) => void;
}

const PLACEHOLDER =
  "e.g. United 245, taxi to runway 9 via Bravo, hold short of runway 9.";

export function ManualTranscriptInput({ onLiveParse, onCommit }: Props) {
  const [value, setValue] = useState("");
  const [preview, setPreview] = useState<ParsedClearance | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const trimmed = value.trim();
      if (!trimmed) {
        setPreview(null);
        onLiveParse(null, "");
        return;
      }
      const parsed = parseClearance(trimmed);
      setPreview(parsed);
      onLiveParse(parsed, trimmed);
    }, 120);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [value, onLiveParse]);

  const commit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const parsed = parseClearance(trimmed);
    onCommit(trimmed, parsed);
    setValue("");
  };

  return (
    <section className="panel flex h-full flex-col">
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <Keyboard className="h-4 w-4 text-primary" />
          <span className="label-primary">MANUAL ENTRY</span>
        </div>
        <span className="label">LIVE PARSE</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              e.preventDefault();
              commit();
            }
          }}
          placeholder={PLACEHOLDER}
          rows={3}
          className="resize-none rounded border border-border bg-background/60 p-2 font-mono text-sm text-foreground outline-none transition focus:border-primary/60 focus:shadow-hud"
          aria-label="Manual ATC transcript"
        />
        <LiveParsePreview parsed={preview} />
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Ctrl/Cmd + Enter to log · live parse updates above
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn"
              onClick={() => setValue("")}
              disabled={!value}
              aria-label="Clear input"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              CLEAR
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={commit}
              disabled={!value.trim()}
              aria-label="Log transmission"
            >
              <Plus className="h-3.5 w-3.5" />
              LOG
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function LiveParsePreview({ parsed }: { parsed: ParsedClearance | null }) {
  if (!parsed) {
    return (
      <div className="rounded border border-dashed border-border/60 bg-background/40 px-3 py-2 font-mono text-[11px] text-muted">
        Parser idle. Start typing an ATC transmission.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-1.5 rounded border border-border/70 bg-background/50 p-2 font-mono text-[11px] md:grid-cols-3">
      <Mini label="CALL" value={parsed.callsign} />
      <Mini label="RWY" value={parsed.runway} />
      <Mini
        label="TAXI"
        value={parsed.taxiways.length ? parsed.taxiways.join(" · ") : null}
      />
      <Mini label="HOLD" value={parsed.holdShort} warn />
      <Mini label="XRWY" value={parsed.runwayCrossing} warn />
      <Mini
        label="HDG"
        value={parsed.heading != null ? `${parsed.heading}°` : null}
      />
      <Mini
        label="ALT"
        value={
          parsed.altitude != null ? `${parsed.altitude.toLocaleString()} ft` : null
        }
      />
      <Mini label="SQK" value={parsed.squawk} />
      <Mini label="FREQ" value={parsed.frequency} />
    </div>
  );
}

function Mini({
  label,
  value,
  warn,
}: {
  label: string;
  value: string | null;
  warn?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded bg-surfaceAlt/60 px-1.5 py-1">
      <span className="text-[10px] uppercase tracking-wider text-muted">
        {label}
      </span>
      <span
        className={
          value
            ? warn
              ? "text-amber"
              : "text-foreground"
            : "text-muted/50"
        }
      >
        {value ?? "—"}
      </span>
    </div>
  );
}
