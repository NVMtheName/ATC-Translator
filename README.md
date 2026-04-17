# ATC Visual Assist

A prototype cockpit-style visual confirmation tool for ATC ground instructions.
It listens to a (mocked) ATC transmission, extracts a structured clearance, and
visualizes the taxi route and hold-short point on a simplified airport diagram.

> **Advisory only. Not a source of clearance. Pilot remains solely responsible
> for verifying and complying with ATC instructions.**
>
> This is a training/demo tool. It is not avionics, not an operational flight
> system, and makes no claim of FAA-certified use. No live audio, no hardware
> integration, no airline features.

## What's in this MVP

- Landing page describing the concept.
- Cockpit-style demo screen with:
  - audio / transcript panel with a **Replay** button (mock playback)
  - structured ATC clearance card with per-field highlighting
  - airport diagram panel with highlighted taxi route and direction chevrons
  - large hold-short warning banner (and a distinct crossing banner)
  - parser confidence indicator (segmented gauge)
  - transmission log panel showing the last 5 transmissions
  - manual transcript input box with live parse preview
  - scenario picker
  - developer note panel documenting parser limitations
- Parser that turns ATC text into structured fields: callsign, runway,
  taxiways, hold short, runway crossing, heading, altitude, squawk, frequency.
- Three seeded scenarios: taxi + hold short, runway crossing, IFR departure.
- Fictional simplified airport diagram (KDEMO) rendered from JSON as SVG.
- Node-based test suite for the parser covering normal and messy phraseology
  (`npm test`).

## Run locally

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

Other scripts:

```bash
npm run typecheck   # tsc --noEmit
npm run build       # next build
npm run start       # serve the production build
npm test            # node:test parser suite (runs tests/*.test.ts)
```

Requires Node 18.17+ (Node 20/22 recommended).

## Project structure

```
src/
  app/
    page.tsx           # landing page
    demo/page.tsx      # main demo screen
    layout.tsx
    globals.css
  components/
    AirportMap.tsx             # SVG airport diagram w/ route overlay + chevrons
    ClearanceCard.tsx          # parsed clearance fields (hold-short highlighted)
    ConfidenceIndicator.tsx    # segmented gauge
    Disclaimer.tsx             # "advisory only" notice
    HoldShortBanner.tsx        # large hold-short / crossing banner
    ManualTranscriptInput.tsx  # textarea with live parse preview
    ParserDevNote.tsx          # documented parser limitations
    ScenarioPicker.tsx
    TimelinePanel.tsx          # last 5 transmissions
    TranscriptPanel.tsx        # transcript w/ mock playback + replay
  data/
    airport.ts         # mock airport (KDEMO) nodes/edges/hold-shorts
    scenarios.ts       # seeded demo transcripts + routes
  lib/
    parser.ts          # ATC text -> structured clearance
    types.ts
    utils.ts
tests/
  parser.test.ts       # node:test cases for the parser
```

## How the parser works

`parseClearance(text)` applies a set of small, targeted regexes with some
phonetic-alphabet and number-word normalization (e.g. `"niner"` -> `9`,
`"Bravo"` -> `B`). It returns a `ParsedClearance` object with each field and a
heuristic confidence score based on how many expected fields were recognized.
This is intentionally simple and readable - not a grammar and not a model.

## Next steps for real audio ingestion and transcription

1. **Audio capture.** Add a browser `MediaRecorder` flow (or a native client)
   to capture VHF audio routed to the device. Keep a rolling buffer so
   "replay last transmission" is backed by real audio.
2. **Speech-to-text.** Plug in a streaming ASR. Options worth evaluating:
   - Whisper (local or hosted) for offline / on-device inference.
   - A streaming cloud ASR with a custom vocabulary biased toward aviation
     phraseology, airport names, runway/taxiway identifiers.
3. **Domain-aware post-processing.** The current regex parser should be
   replaced / augmented by either:
   - A small, aviation-tuned grammar (callsign, runway, taxiway ID shapes,
     hold-short phrases), or
   - An LLM with a strict JSON schema and the airport's taxiway list supplied
     as context, with validation before display.
4. **Airport data.** Replace the mock `airport.ts` with a real source - for
   example ingesting FAA CIFP / airport diagrams, or OurAirports data, and
   building a graph of taxiways, runways, hold-short lines, and runway
   crossings per-airport.
5. **Routing.** Given parsed taxiways + current position, compute the actual
   edge sequence on the taxiway graph (A* over the graph) instead of
   hard-coding the highlighted edges.
6. **Readback helper.** Compare what the pilot reads back (captured via the
   same ASR) against the parsed clearance and flag discrepancies.
7. **Evaluation harness.** Build a test set of real ATC transcripts with
   hand-labeled ground truth to measure field-level precision / recall before
   any of this goes near a real cockpit.
8. **Safety & certification posture.** Keep the advisory-only framing. Any
   step toward operational use requires a formal human-factors and
   certification review that is out of scope here.

## Not in scope (by design)

- Live audio and hardware integration.
- Autopilot, airline, or FAA-certified features.
- Anything that positions this software as an authoritative source of
  clearance.
