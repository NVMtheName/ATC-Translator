import { test } from "node:test";
import assert from "node:assert/strict";
import { parseClearance } from "../src/lib/parser";

test("taxi clearance with hold short and phonetic taxiways", () => {
  const p = parseClearance(
    "Delta 482, Demo Ground, taxi to runway 27 via Alpha, Juliet, Bravo, Charlie, Delta. Hold short of runway 27.",
  );
  assert.equal(p.kind, "taxi");
  assert.equal(p.callsign, "Delta 482");
  assert.equal(p.runway, "27");
  assert.deepEqual(p.taxiways, ["A", "J", "B", "C", "D"]);
  assert.equal(p.holdShort, "RWY 27");
  assert.equal(p.runwayCrossing, null);
  assert.ok(p.confidence >= 0.75);
});

test("runway crossing with continued taxi", () => {
  const p = parseClearance(
    "Skyhawk 3AB, Demo Ground, cross runway 18 at Bravo, continue taxi via Bravo, Foxtrot.",
  );
  assert.equal(p.kind, "runway_crossing");
  assert.equal(p.runwayCrossing, "RWY 18");
  assert.ok(p.taxiways.includes("B"));
  assert.ok(p.taxiways.includes("F"));
});

test("IFR departure clearance with altitude, squawk, and frequency", () => {
  const p = parseClearance(
    "American 1520, cleared to Boston via the DEMO2 departure, runway 27. Climb and maintain five thousand, expect flight level two four zero one zero minutes after departure. Departure frequency 124.35, squawk 4521.",
  );
  assert.equal(p.kind, "departure");
  assert.equal(p.callsign, "American 1520");
  assert.equal(p.runway, "27");
  assert.equal(p.altitude, 5000);
  assert.equal(p.squawk, "4521");
  assert.equal(p.frequency, "124.35");
});

test("runway with side letter (9L) via phonetic", () => {
  const p = parseClearance(
    "JetBlue 22, taxi via Alpha, hold short of runway 9L.",
  );
  assert.equal(p.runway, "9L");
  assert.equal(p.holdShort, "RWY 9L");
});

test("N-number callsign and squawk with 'niner'", () => {
  const p = parseClearance(
    "N123AB, taxi to runway 27 via Charlie, squawk niner four two one.",
  );
  assert.equal(p.callsign, "N123AB");
  assert.equal(p.squawk, "9421");
});

test("heading and altitude with 'fly heading' and 'climb and maintain'", () => {
  const p = parseClearance(
    "United 801, fly heading 270, climb and maintain 8,000.",
  );
  assert.equal(p.heading, 270);
  assert.equal(p.altitude, 8000);
});

test("flight level altitude parses to feet", () => {
  const p = parseClearance(
    "Delta 12, climb and maintain flight level 240.",
  );
  assert.equal(p.altitude, 24000);
});

test("messy phraseology with commas and lowercase phonetic taxiways", () => {
  const p = parseClearance(
    "southwest 455, taxi to 36, via alpha, bravo, hold short 36",
  );
  assert.ok(p.callsign?.toLowerCase().startsWith("southwest"));
  assert.equal(p.runway, "36");
  assert.ok(p.taxiways.includes("A"));
  assert.ok(p.taxiways.includes("B"));
  assert.equal(p.holdShort, "RWY 36");
});

test("frequency after 'contact tower'", () => {
  const p = parseClearance(
    "American 1520, contact tower 118.5 at Bravo.",
  );
  assert.equal(p.frequency, "118.5");
});

test("unknown kind when no clearance verbs present", () => {
  const p = parseClearance("Good morning, how do you hear?");
  assert.equal(p.kind, "unknown");
  assert.equal(p.runway, null);
  assert.equal(p.holdShort, null);
  assert.equal(p.taxiways.length, 0);
  assert.ok(p.confidence < 0.7);
});

test("hold short of a taxiway (not a runway) still captured", () => {
  const p = parseClearance(
    "Cessna 7DF, taxi via Charlie, hold short of Delta.",
  );
  assert.equal(p.holdShort, "D");
});

test("multi-digit runway with 'two seven left' words", () => {
  const p = parseClearance(
    "FedEx 1234 heavy, taxi to runway two seven left via Juliet.",
  );
  // Words "two seven left" convert to "2 7 left" then normalize
  assert.ok(p.runway === "27L" || p.runway === "27");
  assert.ok(p.taxiways.includes("J"));
});

test("empty input returns empty clearance with low confidence", () => {
  const p = parseClearance("");
  assert.equal(p.kind, "unknown");
  assert.equal(p.callsign, null);
  assert.equal(p.runway, null);
  assert.equal(p.taxiways.length, 0);
  assert.ok(p.confidence <= 0.5);
});
