import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export function Disclaimer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-md border border-warn/40 bg-warn/10 px-3 py-2 text-xs text-warn",
        className,
      )}
      role="note"
    >
      <AlertTriangle className="mt-[2px] h-4 w-4 shrink-0" />
      <p className="leading-snug">
        <span className="font-semibold">Advisory only.</span> Not a source of
        clearance. Pilot remains solely responsible for verifying and complying
        with ATC instructions.
      </p>
    </div>
  );
}
