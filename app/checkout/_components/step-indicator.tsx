import { Check } from "lucide-react";
import type { DeliveryMethod } from "@/lib/nigeria";
import { cn } from "@/lib/utils";
import { STEPS } from "./types";

export function StepIndicator({ step, method, go }: { step: number; method: DeliveryMethod; go: (n: number) => void }) {
  return (
    <ol className="mb-8 flex items-center gap-2 overflow-x-auto text-sm" aria-label="Checkout progress">
      {STEPS.map((s, i) => {
        const skipped = i === 2 && method === "pickup";
        return (
          <li key={s} className={cn("flex shrink-0 items-center gap-2", skipped && "opacity-40")}>
            <button
              disabled={i >= step || i === 4 || skipped}
              onClick={() => go(i)}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-full px-3 py-1.5 font-medium",
                i === step ? "bg-primary text-primary-foreground" : i < step ? "text-electric" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "grid h-6 w-6 place-items-center rounded-full border text-xs",
                  i < step && !skipped && "border-electric bg-electric text-white",
                )}
              >
                {i < step && !skipped ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              {skipped ? `${s} (not needed)` : s}
            </button>
            {i < STEPS.length - 1 && <span className="h-px w-6 bg-border" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
