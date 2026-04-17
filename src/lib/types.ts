export type ClearanceKind = "taxi" | "runway_crossing" | "departure" | "unknown";

export interface ParsedClearance {
  kind: ClearanceKind;
  callsign: string | null;
  runway: string | null;
  taxiways: string[];
  holdShort: string | null;
  runwayCrossing: string | null;
  heading: number | null;
  altitude: number | null;
  squawk: string | null;
  frequency: string | null;
  rawText: string;
  confidence: number;
}

export interface AirportNode {
  id: string;
  x: number;
  y: number;
}

export interface AirportEdge {
  id: string;
  kind: "taxiway" | "runway";
  label: string;
  from: string;
  to: string;
  width?: number;
}

export interface AirportHoldShort {
  id: string;
  atTaxiway: string;
  beforeRunway: string;
  nodeId: string;
}

export interface AirportDiagram {
  name: string;
  icao: string;
  viewBox: [number, number, number, number];
  nodes: AirportNode[];
  edges: AirportEdge[];
  holdShorts: AirportHoldShort[];
  aircraftStart: string;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  kind: ClearanceKind;
  transcript: string;
  audioLengthSec: number;
  confidence: number;
  route: {
    taxiwayEdgeIds: string[];
    runwayEdgeId?: string;
    holdShortId?: string;
  };
}
