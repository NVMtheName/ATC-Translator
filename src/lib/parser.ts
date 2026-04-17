import type { ParsedClearance, ClearanceKind } from "./types";

const PHONETIC_TO_LETTER: Record<string, string> = {
  alpha: "A",
  bravo: "B",
  charlie: "C",
  delta: "D",
  echo: "E",
  foxtrot: "F",
  golf: "G",
  hotel: "H",
  india: "I",
  juliet: "J",
  juliett: "J",
  kilo: "K",
  lima: "L",
  mike: "M",
  november: "N",
  oscar: "O",
  papa: "P",
  quebec: "Q",
  romeo: "R",
  sierra: "S",
  tango: "T",
  uniform: "U",
  victor: "V",
  whiskey: "W",
  xray: "X",
  yankee: "Y",
  zulu: "Z",
};

const DIGIT_WORDS: Record<string, string> = {
  zero: "0",
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  fife: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  niner: "9",
};

const PHONETIC_NAMES = Object.keys(PHONETIC_TO_LETTER).join("|");

const AIRLINES = [
  "American",
  "Delta",
  "United",
  "Southwest",
  "JetBlue",
  "Alaska",
  "Cessna",
  "Skyhawk",
  "Spirit",
  "Frontier",
  "FedEx",
  "UPS",
  "Envoy",
  "Republic",
  "SkyWest",
];
const AIRLINE_RE = new RegExp(
  `\\b(${AIRLINES.join("|")})[\\s-]*([A-Z0-9]{1,6})\\b`,
  "i",
);

function wordsToDigits(text: string): string {
  return text.replace(
    /\b(zero|one|two|three|four|five|fife|six|seven|eight|niner|nine)\b/gi,
    (m) => DIGIT_WORDS[m.toLowerCase()] ?? m,
  );
}

// "5 thousand" -> "5000"; "2 4 0" stays as-is (flight levels handled separately).
function expandMagnitudes(text: string): string {
  let t = text;
  t = t.replace(/\b(\d{1,2})\s*thousand\b/gi, (_, d) => `${parseInt(d, 10) * 1000}`);
  t = t.replace(/\b(\d{1,2})\s*hundred\b/gi, (_, d) => `${parseInt(d, 10) * 100}`);
  return t;
}

// Turn "9 4 2 1" (>=3 single digits separated by spaces) into "9421".
function collapseSpacedDigits(text: string): string {
  return text.replace(/(?:\b\d\b(?:\s+|$)){3,}/g, (m) => m.replace(/\s+/g, ""));
}

function normalizeDigitSide(text: string): string {
  return text.replace(/(\d)\s+(left|right|center|centre)\b/gi, (_, d, s) => {
    const side = s[0].toUpperCase();
    return `${d}${side}`;
  });
}

function prepare(text: string): string {
  let t = wordsToDigits(text);
  t = expandMagnitudes(t);
  t = collapseSpacedDigits(t);
  t = normalizeDigitSide(t);
  return t;
}

function normalizeTaxiwayToken(tokRaw: string): string | null {
  const tok = tokRaw.trim().replace(/[.,;]/g, "");
  if (!tok) return null;
  const lower = tok.toLowerCase();
  if (PHONETIC_TO_LETTER[lower]) return PHONETIC_TO_LETTER[lower];
  if (/^[A-Za-z]\d{1,2}$/.test(tok)) return tok.toUpperCase();
  if (/^[A-Za-z]$/.test(tok)) return tok.toUpperCase();
  return null;
}

const TAXI_SEGMENT_END =
  /(?:\.|hold\s+short|cross\s+runway|contact|squawk|climb|maintain|descend|departure\s+frequency|and\s+monitor|then\s+hold)/i;

function extractTaxiways(text: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();

  const push = (tok: string) => {
    const n = normalizeTaxiwayToken(tok);
    if (n && !seen.has(n)) {
      seen.add(n);
      found.push(n);
    }
  };

  const segRe = /\b(?:via|taxi\s+via|taxiway|then)\s+([^.]*)/gi;
  for (const m of text.matchAll(segRe)) {
    let seg = m[1];
    const endMatch = seg.match(TAXI_SEGMENT_END);
    if (endMatch && endMatch.index !== undefined) {
      seg = seg.slice(0, endMatch.index);
    }
    const tokens = seg.split(/[,\s]+|\band\b/i).filter(Boolean);
    for (const tok of tokens) push(tok);
  }

  return found;
}

function extractRunway(text: string): string | null {
  const t = prepare(text);
  // Try "runway N N[LRC]?" (two digits separated by a space) first so we don't
  // prematurely consume just the first digit with the single-number pattern.
  const m2 = t.match(/\brunway\s+(\d)\s+(\d)([LRC]?)\b/i);
  if (m2) return `${m2[1]}${m2[2]}${(m2[3] || "").toUpperCase()}`;
  const m = t.match(/\brunway\s+(\d{1,2}[LRC]?)\b/i);
  if (m) return m[1].toUpperCase();
  const m3 = t.match(/\btaxi\s+to\s+(\d{1,2}[LRC]?)\b/i);
  if (m3) return m3[1].toUpperCase();
  return null;
}

function extractCallsign(text: string): string | null {
  // N-number: no space between N and digits (e.g. N123AB, N7DF).
  const n = text.match(/\bN\d{1,5}[A-Z]{0,2}\b/);
  if (n) return n[0].toUpperCase();
  const cleaned = wordsToDigits(text);
  const m = cleaned.match(AIRLINE_RE);
  if (m) {
    const airline = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase();
    return `${airline} ${m[2].toUpperCase()}`;
  }
  return null;
}

function extractHoldShort(text: string): string | null {
  const t = prepare(text);
  const m = t.match(/hold\s+short\s+(?:of\s+)?runway\s+(\d{1,2}[LRC]?)/i);
  if (m) return `RWY ${m[1].toUpperCase()}`;
  const mBare = t.match(/hold\s+short\s+(?:of\s+)?(\d{1,2}[LRC]?)\b/i);
  if (mBare) return `RWY ${mBare[1].toUpperCase()}`;
  const mTax = t.match(/hold\s+short\s+(?:of\s+)?([A-Za-z]\d?)\b/);
  if (mTax) {
    const n = normalizeTaxiwayToken(mTax[1]);
    return n;
  }
  const mPhon = new RegExp(
    `hold\\s+short\\s+(?:of\\s+)?(${PHONETIC_NAMES})\\b`,
    "i",
  ).exec(t);
  if (mPhon) return PHONETIC_TO_LETTER[mPhon[1].toLowerCase()];
  return null;
}

function extractCrossing(text: string): string | null {
  const t = prepare(text);
  const m = t.match(/\bcross\s+runway\s+(\d{1,2}[LRC]?)\b/i);
  if (m) return `RWY ${m[1].toUpperCase()}`;
  return null;
}

function extractHeading(text: string): number | null {
  const t = prepare(text);
  const m = t.match(/\b(?:fly\s+)?heading\s+(\d{1,3})\b/i);
  if (m) return Math.min(360, parseInt(m[1], 10));
  return null;
}

function extractAltitude(text: string): number | null {
  const t = prepare(text);
  const m = t.match(
    /\b(?:climb|maintain|descend)(?:\s+and\s+maintain)?\s+(\d{1,3}),?(\d{3})\b/i,
  );
  if (m) return parseInt(m[1] + m[2], 10);
  const m2 = t.match(/\b(\d{1,2})[,\s]?(\d{3})\s*feet\b/i);
  if (m2) return parseInt(m2[1] + m2[2], 10);
  const mPlain = t.match(/\b(?:climb|maintain|descend)(?:\s+and\s+maintain)?\s+(\d{4,5})\b/i);
  if (mPlain) return parseInt(mPlain[1], 10);
  const fl = t.match(/\bflight\s+level\s+(\d{2,3})\b/i);
  if (fl) return parseInt(fl[1], 10) * 100;
  return null;
}

function extractSquawk(text: string): string | null {
  const t = prepare(text);
  const m = t.match(/\bsquawk\s+(\d{4})\b/i);
  return m ? m[1] : null;
}

function extractFrequency(text: string): string | null {
  const t = wordsToDigits(text).replace(/\bpoint\b/gi, ".");
  const m = t.match(/\b(1[12]\d\.\d{1,3})\b/);
  if (m) return m[1];
  return null;
}

function classify(text: string): ClearanceKind {
  const lower = text.toLowerCase();
  if (/cross\s+runway/.test(lower)) return "runway_crossing";
  if (
    /cleared\s+for\s+takeoff|cleared\s+to\s+\w+(?:\s+airport|\s+via)|\bdeparture\s+frequency\b|\bdeparture\b.+\bsquawk\b/.test(
      lower,
    )
  ) {
    return "departure";
  }
  if (/taxi\s+to|taxi\s+via|hold\s+short|\bvia\b/.test(lower)) return "taxi";
  return "unknown";
}

function confidenceFor(p: Omit<ParsedClearance, "confidence" | "rawText">): number {
  let score = 0.4;
  if (p.callsign) score += 0.12;
  if (p.runway) score += 0.12;
  if (p.taxiways.length) score += 0.1;
  if (p.holdShort || p.runwayCrossing) score += 0.1;
  if (p.frequency) score += 0.06;
  if (p.squawk) score += 0.05;
  if (p.heading != null) score += 0.04;
  if (p.altitude != null) score += 0.05;
  return Math.min(0.99, Math.round(score * 100) / 100);
}

export function parseClearance(text: string): ParsedClearance {
  const base = {
    kind: classify(text),
    callsign: extractCallsign(text),
    runway: extractRunway(text),
    taxiways: extractTaxiways(text),
    holdShort: extractHoldShort(text),
    runwayCrossing: extractCrossing(text),
    heading: extractHeading(text),
    altitude: extractAltitude(text),
    squawk: extractSquawk(text),
    frequency: extractFrequency(text),
  };
  return {
    ...base,
    rawText: text,
    confidence: text.trim() ? confidenceFor(base) : 0,
  };
}
