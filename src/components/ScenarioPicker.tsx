"use client";

import type { Scenario } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  scenarios: Scenario[];
  activeId: string | null;
  onChange: (id: string) => void;
}

export function ScenarioPicker({ scenarios, activeId, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <span className="label hidden self-center md:inline">LOAD</span>
      {scenarios.map((s) => {
        const active = s.id === activeId;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onChange(s.id)}
            className={cn(
              "rounded border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition",
              active
                ? "border-primary/60 bg-primary/10 text-primary"
                : "border-border bg-surfaceAlt text-muted hover:text-foreground",
            )}
          >
            {s.title}
          </button>
        );
      })}
    </div>
  );
}
