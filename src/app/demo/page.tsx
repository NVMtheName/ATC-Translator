"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { ArrowLeft, Plane } from "lucide-react";

import { AirportMap } from "@/components/AirportMap";
import { ClearanceCard } from "@/components/ClearanceCard";
import { ConfidenceIndicator } from "@/components/ConfidenceIndicator";
import { Disclaimer } from "@/components/Disclaimer";
import { HoldShortBanner } from "@/components/HoldShortBanner";
import { ManualTranscriptInput } from "@/components/ManualTranscriptInput";
import { ParserDevNote } from "@/components/ParserDevNote";
import { ScenarioPicker } from "@/components/ScenarioPicker";
import { TimelinePanel, type HistoryEntry } from "@/components/TimelinePanel";
import { TranscriptPanel } from "@/components/TranscriptPanel";
import { airport } from "@/data/airport";
import { scenarios } from "@/data/scenarios";
import { parseClearance } from "@/lib/parser";
import type { ParsedClearance, Scenario } from "@/lib/types";

const MAX_HISTORY = 5;

function seedHistory(): HistoryEntry[] {
  // Seed with the 3 demo scenarios as prior "transmissions".
  const now = Date.now();
  return scenarios.map((s, idx) => ({
    id: `seed-${s.id}`,
    at: new Date(now - (scenarios.length - idx) * 60_000),
    source: "scenario",
    label: s.title,
    transcript: s.transcript,
    parsed: { ...parseClearance(s.transcript), confidence: s.confidence },
  }));
}

export default function DemoPage() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => seedHistory());
  const [activeId, setActiveId] = useState<string>(history[history.length - 1].id);
  const [livePreview, setLivePreview] = useState<ParsedClearance | null>(null);
  const [livePreviewText, setLivePreviewText] = useState<string>("");

  const active = history.find((h) => h.id === activeId) ?? null;
  const activeScenario: Scenario | null = useMemo(() => {
    if (!active) return null;
    if (active.source === "scenario") {
      const id = active.id.replace(/^seed-/, "");
      return scenarios.find((s) => s.id === id) ?? null;
    }
    return null;
  }, [active]);

  // Display clearance: the live preview takes precedence when it has content,
  // otherwise the active transmission's parsed clearance.
  const displayClearance: ParsedClearance = livePreview ?? active?.parsed ?? {
    kind: "unknown",
    callsign: null,
    runway: null,
    taxiways: [],
    holdShort: null,
    runwayCrossing: null,
    heading: null,
    altitude: null,
    squawk: null,
    frequency: null,
    rawText: "",
    confidence: 0,
  };

  const displayTranscript = livePreviewText || active?.transcript || "";
  const displayLength = livePreview
    ? Math.max(3, displayTranscript.split(/\s+/).length * 0.35)
    : activeScenario?.audioLengthSec ?? 6;
  const displaySource = livePreview
    ? "MAN"
    : activeScenario?.kind === "departure"
    ? "CLR"
    : "GND";

  const selectScenario = useCallback((scenarioId: string) => {
    setActiveId(`seed-${scenarioId}`);
    setLivePreview(null);
    setLivePreviewText("");
  }, []);

  const onLiveParse = useCallback(
    (parsed: ParsedClearance | null, text: string) => {
      setLivePreview(parsed);
      setLivePreviewText(text);
    },
    [],
  );

  const onCommit = useCallback(
    (text: string, parsed: ParsedClearance) => {
      const entry: HistoryEntry = {
        id: `manual-${Date.now()}`,
        at: new Date(),
        source: "manual",
        label: parsed.callsign ?? "Manual entry",
        transcript: text,
        parsed,
      };
      setHistory((prev) => {
        const next = [...prev, entry];
        return next.slice(-MAX_HISTORY);
      });
      setActiveId(entry.id);
      setLivePreview(null);
      setLivePreviewText("");
    },
    [],
  );

  const activeScenarioIdForPicker =
    active?.source === "scenario"
      ? active.id.replace(/^seed-/, "")
      : null;

  return (
    <main className="mx-auto flex min-h-screen max-w-[1500px] flex-col gap-3 px-4 py-4 md:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="btn" aria-label="Back to landing">
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
          <Plane className="h-5 w-5 text-primary" />
          <div className="font-mono text-sm font-semibold uppercase tracking-[0.22em]">
            ATC Visual Assist
          </div>
          <span className="chip border-primary/40 text-primary">DEMO · KDEMO</span>
        </div>
        <ScenarioPicker
          scenarios={scenarios}
          activeId={activeScenarioIdForPicker}
          onChange={selectScenario}
        />
      </header>

      <Disclaimer />

      <HoldShortBanner
        holdShort={displayClearance.holdShort}
        runwayCrossing={displayClearance.runwayCrossing}
      />

      <div className="grid flex-1 gap-3 md:grid-cols-12">
        <div className="flex min-h-[380px] flex-col gap-3 md:col-span-3">
          <div className="min-h-[220px] grow">
            <TimelinePanel
              entries={[...history].reverse()}
              activeId={activeId}
              onSelect={(id) => {
                setActiveId(id);
                setLivePreview(null);
                setLivePreviewText("");
              }}
            />
          </div>
          <ConfidenceIndicator value={displayClearance.confidence} />
        </div>

        <div className="flex min-h-[380px] flex-col gap-3 md:col-span-6">
          <div className="min-h-[220px] grow">
            <AirportMap airport={airport} scenario={activeScenario} />
          </div>
          <div className="min-h-[180px]">
            <ManualTranscriptInput
              onLiveParse={onLiveParse}
              onCommit={onCommit}
            />
          </div>
        </div>

        <div className="flex min-h-[380px] flex-col gap-3 md:col-span-3">
          <div className="min-h-[220px]">
            <TranscriptPanel
              transcript={displayTranscript || "— No transmission selected —"}
              audioLengthSec={displayLength}
              source={displaySource}
            />
          </div>
          <div className="grow">
            <ClearanceCard clearance={displayClearance} />
          </div>
        </div>
      </div>

      <ParserDevNote />

      <section className="panel p-3">
        <div className="label mb-1">ACTIVE TRANSMISSION</div>
        {active ? (
          <>
            <h2 className="font-mono text-sm font-semibold tracking-wide">
              {active.label}
            </h2>
            {activeScenario && (
              <p className="mt-1 text-xs text-muted">{activeScenario.description}</p>
            )}
            {!activeScenario && active.source === "manual" && (
              <p className="mt-1 text-xs text-muted">
                Logged from manual input at {active.at.toLocaleTimeString()}.
              </p>
            )}
          </>
        ) : (
          <p className="text-xs text-muted">No transmission selected.</p>
        )}
      </section>
    </main>
  );
}
