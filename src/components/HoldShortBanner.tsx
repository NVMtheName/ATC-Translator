import { ShieldAlert, AlertOctagon } from "lucide-react";

interface Props {
  holdShort: string | null;
  runwayCrossing: string | null;
}

export function HoldShortBanner({ holdShort, runwayCrossing }: Props) {
  if (!holdShort && !runwayCrossing) {
    return (
      <div className="flex items-center gap-3 rounded-md border border-border/70 bg-surface/60 px-4 py-2 font-mono text-xs text-muted">
        <span className="inline-block h-2 w-2 rounded-full bg-accent animate-blink" />
        NO RUNWAY CONFLICT DETECTED · GROUND CLEARANCE ONLY
      </div>
    );
  }

  if (runwayCrossing) {
    return (
      <div
        role="alert"
        aria-live="assertive"
        className="relative overflow-hidden rounded-md border-2 border-amber bg-amber/10 text-amber shadow-[0_0_30px_-6px_hsl(38_100%_55%/0.6)]"
      >
        <div className="flex items-center gap-4 px-5 py-4">
          <AlertOctagon className="h-10 w-10 shrink-0 animate-pulseRing" />
          <div className="grow">
            <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-amber/80">
              Runway crossing clearance
            </div>
            <div className="mt-0.5 font-mono text-2xl font-bold tracking-wider md:text-3xl">
              CLEARED TO CROSS {runwayCrossing}
            </div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-amber/70">
              Scan both directions · Readback required
            </div>
          </div>
          <span className="chip border-amber/60 text-amber">VERIFY</span>
        </div>
      </div>
    );
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="relative overflow-hidden rounded-md border-2 border-danger bg-black/60 text-danger shadow-danger"
    >
      <div className="absolute inset-x-0 top-0 h-2 diagonal-stripes animate-stripe" />
      <div className="absolute inset-x-0 bottom-0 h-2 diagonal-stripes animate-stripe" />
      <div className="flex items-center gap-5 px-6 py-5">
        <div className="relative">
          <ShieldAlert className="h-12 w-12" />
          <span className="absolute inset-0 -z-10 rounded-full bg-danger/30 blur-xl animate-pulseRing" />
        </div>
        <div className="grow">
          <div className="font-mono text-[11px] uppercase tracking-[0.32em] text-danger/80">
            WARNING · RUNWAY INCURSION RISK
          </div>
          <div className="mt-1 font-mono text-3xl font-bold tracking-[0.1em] md:text-4xl">
            HOLD SHORT {holdShort}
          </div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-danger/80">
            Do not cross without tower clearance · Verify aircraft stopped
          </div>
        </div>
        <span className="hidden rounded border-2 border-danger px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.3em] text-danger animate-blink md:inline">
          STOP
        </span>
      </div>
    </div>
  );
}
