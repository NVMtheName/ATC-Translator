import Link from "next/link";
import {
  Plane,
  Radio,
  MapPinned,
  ShieldAlert,
  ClipboardCheck,
  ArrowRight,
} from "lucide-react";
import { Disclaimer } from "@/components/Disclaimer";

export default function LandingPage() {
  return (
    <main className="relative mx-auto max-w-6xl px-6 pb-20 pt-10 md:pt-16">
      <nav className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold tracking-wide">
          <Plane className="h-5 w-5 text-primary" />
          <span>ATC Visual Assist</span>
          <span className="chip ml-2">PROTOTYPE</span>
        </div>
        <Link
          href="/demo"
          className="btn btn-primary"
          aria-label="Open the demo"
        >
          Launch demo <ArrowRight className="h-4 w-4" />
        </Link>
      </nav>

      <section className="mt-14 grid gap-8 md:mt-20 md:grid-cols-5">
        <div className="md:col-span-3">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            See what ground just said.
          </h1>
          <p className="mt-5 max-w-xl text-muted">
            ATC Visual Assist is a cockpit-style confirmation tool that turns
            ATC ground instructions into structured, highlighted visuals - the
            clearance, the taxi route, and the hold-short - so pilots can
            verify before they roll.
          </p>
          <p className="mt-3 max-w-xl text-sm text-muted">
            Focused narrowly on ground operations and taxi safety. Built as a
            training and demo tool, not avionics.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/demo" className="btn btn-primary">
              Launch demo <ArrowRight className="h-4 w-4" />
            </Link>
            <span className="btn opacity-60" aria-disabled="true">
              Source (not published)
            </span>
          </div>

          <Disclaimer className="mt-8 max-w-xl" />
        </div>

        <div className="md:col-span-2">
          <div className="panel p-5">
            <div className="label">Sample transcription</div>
            <p className="mt-2 font-mono text-sm leading-relaxed text-foreground">
              &ldquo;Delta 482, Demo Ground, taxi to runway 27 via Alpha,
              Juliet, Bravo, Charlie, Delta. Hold short of runway 27.&rdquo;
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <Field label="Callsign" value="Delta 482" />
              <Field label="Runway" value="27" />
              <Field label="Taxi via" value="A · J · B · C · D" />
              <Field label="Hold short" value="RWY 27" warn />
            </div>
          </div>
        </div>
      </section>

      <section className="mt-20 grid gap-5 md:grid-cols-4">
        <Feature
          icon={<Radio className="h-5 w-5" />}
          title="Transcript panel"
          body="A replayable transcript of the last transmission with confidence per field."
        />
        <Feature
          icon={<ClipboardCheck className="h-5 w-5" />}
          title="Clearance card"
          body="Parsed callsign, runway, taxiways, hold short, heading, altitude, squawk, frequency."
        />
        <Feature
          icon={<MapPinned className="h-5 w-5" />}
          title="Airport diagram"
          body="Simplified airport map with a highlighted taxi route overlay you can eyeball."
        />
        <Feature
          icon={<ShieldAlert className="h-5 w-5" />}
          title="Hold short banner"
          body="A large visual warning whenever the instruction requires holding short of a runway."
        />
      </section>

      <footer className="mt-24 border-t border-border pt-6 text-xs text-muted">
        Mock data only. No live audio, no hardware integration, no FAA-certified
        use. For training and demonstration.
      </footer>
    </main>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="panel p-5">
      <div className="flex items-center gap-2 text-primary">{icon}<span className="label text-primary">{title}</span></div>
      <p className="mt-3 text-sm text-foreground/90">{body}</p>
    </div>
  );
}

function Field({
  label,
  value,
  warn,
}: {
  label: string;
  value: string;
  warn?: boolean;
}) {
  return (
    <div className="rounded-md border border-border bg-surfaceAlt px-2 py-1.5">
      <div className="label">{label}</div>
      <div
        className={
          "mt-0.5 font-mono text-sm " + (warn ? "text-warn" : "text-foreground")
        }
      >
        {value}
      </div>
    </div>
  );
}
