import type { Scenario } from "@/lib/types";

export const scenarios: Scenario[] = [
  {
    id: "taxi-hold-short",
    title: "Taxi with hold short",
    description:
      "Ground instructs taxi to runway 27 via A, J, B, hold short of runway 27 at taxiway D.",
    kind: "taxi",
    transcript:
      "Delta 482, Demo Ground, taxi to runway 27 via Alpha, Juliet, Bravo, Charlie, Delta. Hold short of runway 27.",
    audioLengthSec: 7.4,
    confidence: 0.93,
    route: {
      taxiwayEdgeIds: [
        "e_gate_a2",
        "e_A",
        "e_J_top",
        "e_B_top",
        "e_C_top",
        "e_D",
      ],
      holdShortId: "hs_rwy27_via_D",
    },
  },
  {
    id: "runway-crossing",
    title: "Runway crossing clearance",
    description:
      "Ground clears the aircraft to cross runway 18 at taxiway B while continuing to the south ramp.",
    kind: "runway_crossing",
    transcript:
      "Skyhawk 3AB, Demo Ground, cross runway 18 at Bravo, continue taxi via Bravo, Foxtrot.",
    audioLengthSec: 5.8,
    confidence: 0.88,
    route: {
      taxiwayEdgeIds: [
        "e_gate_a2",
        "e_A",
        "e_J_top",
        "e_B_top",
        "e_B_down",
        "e_cross_north",
        "e_cross_south",
      ],
      runwayEdgeId: "e_rwy_18_36",
    },
  },
  {
    id: "departure-clearance",
    title: "IFR departure clearance",
    description:
      "Clearance delivery issues an IFR departure with heading, altitude, squawk, and departure frequency.",
    kind: "departure",
    transcript:
      "American 1520, cleared to Boston via the DEMO2 departure, runway 27. Climb and maintain five thousand, expect flight level two four zero one zero minutes after departure. Departure frequency 124.35, squawk 4521.",
    audioLengthSec: 11.2,
    confidence: 0.91,
    route: {
      taxiwayEdgeIds: [],
    },
  },
];
