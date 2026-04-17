"use client";

import { useMemo } from "react";
import { Map as MapIcon } from "lucide-react";
import type { AirportDiagram, Scenario } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  airport: AirportDiagram;
  scenario: Scenario | null;
}

export function AirportMap({ airport, scenario }: Props) {
  const [vx, vy, vw, vh] = airport.viewBox;
  const nodeById = useMemo(
    () => Object.fromEntries(airport.nodes.map((n) => [n.id, n])),
    [airport.nodes],
  );

  const highlightedEdgeIds = new Set(scenario?.route.taxiwayEdgeIds ?? []);
  const crossingRunwayEdgeId = scenario?.route.runwayEdgeId;
  const holdShort = airport.holdShorts.find(
    (h) => h.id === scenario?.route.holdShortId,
  );

  const aircraft = nodeById[airport.aircraftStart];

  return (
    <section className="panel flex h-full flex-col">
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <MapIcon className="h-4 w-4 text-primary" />
          <span className="label-primary">AIRPORT DIAGRAM</span>
          <span className="chip border-primary/40 text-primary">{airport.icao}</span>
          <span className="font-mono text-[11px] text-muted">{airport.name}</span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-wider text-muted">
          <Legend color="bg-border" label="TAXIWAY" />
          <Legend color="bg-primary" label="ROUTE" />
          <Legend color="bg-amber" label="CROSS" />
          <Legend color="bg-danger" label="HOLD SHORT" />
        </div>
      </div>

      <div className="scanline relative flex-1 p-2">
        <svg
          viewBox={`${vx} ${vy} ${vw} ${vh}`}
          className="h-full w-full rounded-sm bg-background/60"
          role="img"
          aria-label={`${airport.name} diagram`}
        >
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-borderStrong/30"
              />
            </pattern>
            <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect x={vx} y={vy} width={vw} height={vh} fill="url(#grid)" />

          {/* Runways */}
          {airport.edges
            .filter((e) => e.kind === "runway")
            .map((e) => {
              const a = nodeById[e.from];
              const b = nodeById[e.to];
              const isCrossing = crossingRunwayEdgeId === e.id;
              return (
                <g key={e.id}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    strokeWidth={e.width ?? 18}
                    className={cn(
                      "stroke-surfaceAlt",
                      isCrossing && "stroke-amber/40",
                    )}
                    strokeLinecap="round"
                  />
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    strokeWidth={2}
                    strokeDasharray="10 10"
                    className={cn(
                      "stroke-foreground/70",
                      isCrossing && "stroke-amber",
                    )}
                  />
                </g>
              );
            })}

          {/* Taxiways */}
          {airport.edges
            .filter((e) => e.kind === "taxiway")
            .map((e) => {
              const a = nodeById[e.from];
              const b = nodeById[e.to];
              const highlighted = highlightedEdgeIds.has(e.id);
              return (
                <g key={e.id}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    strokeWidth={highlighted ? 10 : 6}
                    className={cn(
                      "transition-[stroke-width]",
                      highlighted ? "stroke-primary" : "stroke-border",
                    )}
                    strokeLinecap="round"
                  />
                  {highlighted && (
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      strokeWidth={22}
                      className="stroke-primary/20"
                      strokeLinecap="round"
                      filter="url(#routeGlow)"
                    />
                  )}
                </g>
              );
            })}

          {/* Route direction chevrons */}
          {scenario?.route.taxiwayEdgeIds.map((id, idx) => {
            const e = airport.edges.find((x) => x.id === id);
            if (!e) return null;
            const a = nodeById[e.from];
            const b = nodeById[e.to];
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const angle =
              (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
            return (
              <g
                key={"chev-" + id + idx}
                transform={`translate(${mx} ${my}) rotate(${angle})`}
              >
                <polygon
                  points="-6,-5 6,0 -6,5"
                  className="fill-primary"
                  opacity={0.95}
                />
              </g>
            );
          })}

          {/* Taxiway labels */}
          {airport.edges
            .filter((e) => e.kind === "taxiway")
            .map((e) => {
              const a = nodeById[e.from];
              const b = nodeById[e.to];
              const mx = (a.x + b.x) / 2 + 14;
              const my = (a.y + b.y) / 2 - 14;
              return (
                <g key={"lbl-" + e.id}>
                  <rect
                    x={mx - 10}
                    y={my - 8}
                    width={20}
                    height={14}
                    rx={2}
                    className="fill-background stroke-border"
                  />
                  <text
                    x={mx}
                    y={my - 1}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-foreground font-mono text-[10px]"
                  >
                    {e.label}
                  </text>
                </g>
              );
            })}

          {/* Hold short marker */}
          {holdShort &&
            (() => {
              const n = nodeById[holdShort.nodeId];
              return (
                <g>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={22}
                    className="fill-danger/20 stroke-danger"
                    strokeWidth={2}
                  >
                    <animate
                      attributeName="r"
                      values="18;26;18"
                      dur="1.2s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle cx={n.x} cy={n.y} r={5} className="fill-danger" />
                  <text
                    x={n.x}
                    y={n.y - 30}
                    textAnchor="middle"
                    className="fill-danger font-mono text-[11px] font-semibold"
                  >
                    HOLD SHORT RWY {holdShort.beforeRunway}
                  </text>
                </g>
              );
            })()}

          {/* Aircraft marker */}
          {aircraft && (
            <g>
              <circle
                cx={aircraft.x}
                cy={aircraft.y}
                r={9}
                className="fill-accent"
              />
              <circle
                cx={aircraft.x}
                cy={aircraft.y}
                r={18}
                className="fill-transparent stroke-accent/60"
                strokeWidth={2}
              >
                <animate
                  attributeName="r"
                  values="12;22;12"
                  dur="2.4s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.9;0.1;0.9"
                  dur="2.4s"
                  repeatCount="indefinite"
                />
              </circle>
              <text
                x={aircraft.x + 14}
                y={aircraft.y + 4}
                className="fill-accent font-mono text-[11px]"
              >
                YOU
              </text>
            </g>
          )}
        </svg>
      </div>
    </section>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className={cn("inline-block h-2 w-4 rounded-sm", color)} />
      {label}
    </span>
  );
}
