"use client";

import { Play, Pause, RotateCcw, Radio } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Props {
  transcript: string;
  audioLengthSec: number;
  frequency?: string;
  source?: "GND" | "TWR" | "CLR" | "DEP" | "MAN";
  onReplay?: () => void;
}

const SOURCE_LABEL: Record<NonNullable<Props["source"]>, string> = {
  GND: "GROUND",
  TWR: "TOWER",
  CLR: "CLEARANCE",
  DEP: "DEPARTURE",
  MAN: "MANUAL",
};

export function TranscriptPanel({
  transcript,
  audioLengthSec,
  frequency = "121.900",
  source = "GND",
  onReplay,
}: Props) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(1);
  const startedAt = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    setPlaying(false);
    setProgress(1);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, [transcript]);

  useEffect(() => {
    if (!playing) return;
    startedAt.current = performance.now();
    const tick = () => {
      if (startedAt.current === null) return;
      const elapsed = (performance.now() - startedAt.current) / 1000;
      const pct = Math.min(1, elapsed / audioLengthSec);
      setProgress(pct);
      if (pct < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setPlaying(false);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, audioLengthSec]);

  const replay = () => {
    setProgress(0);
    setPlaying(true);
    onReplay?.();
  };

  const words = transcript.split(/(\s+)/);
  const shown = Math.floor(progress * words.length);

  return (
    <section className="panel flex h-full flex-col">
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-primary" />
          <span className="label-primary">AUDIO · TRANSCRIPT</span>
          <span className="chip">{SOURCE_LABEL[source]}</span>
          <span className="font-mono text-[11px] text-muted">{frequency}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="btn"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {playing ? "PLAY" : "PLAY"}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={replay}
            aria-label="Replay last transmission"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            REPLAY
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-muted">
          <span className="tabular-nums text-foreground">
            {(progress * audioLengthSec).toFixed(1)}s
          </span>
          <span className="relative h-1 flex-1 overflow-hidden rounded bg-border/80">
            <span
              className="absolute inset-y-0 left-0 bg-primary transition-[width] duration-75"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </span>
          <span className="tabular-nums">{audioLengthSec.toFixed(1)}s</span>
        </div>

        <div className="scroll-thin grow overflow-auto rounded border border-border/70 bg-background/50 p-3 font-mono text-sm leading-relaxed">
          {words.map((w, i) => (
            <span
              key={i}
              className={i < shown ? "text-foreground" : "text-muted/50"}
            >
              {w}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
