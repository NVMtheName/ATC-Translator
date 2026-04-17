import { Wrench } from "lucide-react";

export function ParserDevNote() {
  return (
    <section className="panel p-4">
      <div className="flex items-center gap-2">
        <Wrench className="h-4 w-4 text-amber" />
        <span className="label-primary !text-amber">
          DEVELOPER NOTE · PARSER LIMITATIONS
        </span>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-wider text-foreground">
            What the parser does
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            A small set of regexes with phonetic-alphabet and number-word
            normalization, run over pre-transcribed text. No grammar, no model,
            no airport context. The confidence score reflects how many expected
            fields were recognized - it is not a speech-recognition confidence.
          </p>
        </div>
        <div>
          <h3 className="font-mono text-xs uppercase tracking-wider text-foreground">
            Known failure modes
          </h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-xs leading-relaxed text-muted">
            <li>
              Ambiguous single letters. &ldquo;Taxi Alpha&rdquo; vs. callsign
              letter &ldquo;A&rdquo; can be misattributed; taxiway extraction
              stops at the first non-taxiway token.
            </li>
            <li>
              Readbacks and corrections. A second transmission
              (&ldquo;correction, runway 9 Left&rdquo;) overwrites nothing -
              history must be reconciled outside the parser.
            </li>
            <li>
              Non-standard phraseology. Regional controller shorthand, rapid
              speech, and stepped-on transmissions are not modeled.
            </li>
            <li>
              Numbers fused to letters (e.g.{" "}
              <span className="font-mono">&ldquo;A7&rdquo;</span>) parse, but
              mixed spellings (<span className="font-mono">&ldquo;A seven&rdquo;</span>)
              may drop the digit.
            </li>
            <li>
              No airport graph. The parser returns taxiway letters only; it does
              not validate that the route is actually reachable on this field.
            </li>
            <li>
              Frequencies without a context word (tower, ground, departure) may
              be missed, and 8.33 kHz channel spacing is not handled specifically.
            </li>
            <li>
              Altitudes in flight levels vs. thousands of feet both parse, but a
              bare number like &ldquo;five thousand&rdquo; relies on a leading
              verb (climb/maintain/descend).
            </li>
          </ul>
        </div>
      </div>
      <p className="mt-3 font-mono text-[11px] leading-relaxed text-muted">
        Rule of thumb: treat parsed fields as suggestions to verify against the
        transcript, never as authoritative. Production use would replace these
        regexes with a domain-aware extractor validated against a labeled
        corpus.
      </p>
    </section>
  );
}
