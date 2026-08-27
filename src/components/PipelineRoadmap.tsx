"use client";

import { ChevronRight } from "lucide-react";
import { pipelineOrder, splitPhaseLabel } from "@/data/site";
import { useRevealRef } from "@/components/Reveal";
import { cn } from "@/lib/utils";

const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

/*
 * A ruled catalogue rather than a stack of pill badges. The badges encoded
 * standing through fill — solid for core, outline for optional — but at a
 * glance that read as arbitrary rather than meaningful. Here every row is
 * typographically identical and the distinction lives where it belongs: an
 * italic qualifier, and the weight of the plate numeral.
 */
export function PipelineRoadmap() {
  const ref = useRevealRef<HTMLOListElement>();

  return (
    <section
      className="py-20 sm:py-28 bg-wash-lime"
      aria-labelledby="roadmap-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-14">
          <p className="title-card text-[11px] text-brass-700 mb-4">
            Full Metapipeline Order
          </p>
          <h2
            id="roadmap-heading"
            className="font-display text-3xl sm:text-4xl font-medium text-ink-900 mb-4"
          >
            The complete analysis roadmap
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Core QC and read-based profiling are covered in depth here. The
            optional stages extend to MAG reconstruction, AMR detection, strain
            profiling, and publication-ready visualisation.
          </p>
        </div>

        <ol ref={ref} className="reveal max-w-4xl mx-auto border-t border-border-strong">
          {pipelineOrder.map((phase, index) => {
            const { name, optional } = splitPhaseLabel(phase.phase);

            return (
              <li
                key={phase.phase}
                style={{ "--i": index } as React.CSSProperties}
                className="reveal-item grid grid-cols-[1.75rem_1fr] sm:grid-cols-[3rem_1fr] gap-x-4 sm:gap-x-8 py-6 border-b border-border"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "font-display text-lg leading-none pt-[3px] select-none",
                    optional ? "text-ink-300" : "text-brass-600"
                  )}
                >
                  {NUMERALS[index]}
                </span>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-2.5">
                    <h3 className="title-card text-[11px] text-ink-900">
                      {name}
                    </h3>
                    {optional && (
                      <span className="font-display italic text-[13px] text-ink-400">
                        optional
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                    {phase.steps.map((step, stepIndex) => (
                      <span key={step} className="flex items-center gap-2">
                        <span className="text-sm text-ink-600">{step}</span>
                        {stepIndex < phase.steps.length - 1 && (
                          <ChevronRight
                            className="w-3 h-3 text-ink-200 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
