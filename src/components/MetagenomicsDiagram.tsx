"use client";

import { ArrowRight } from "lucide-react";
import { useRevealRef } from "@/components/Reveal";

interface MetagenomicsDiagramProps {
  steps: Array<{ id: string; label: string; description: string }>;
}

export function MetagenomicsDiagram({ steps }: MetagenomicsDiagramProps) {
  // Two independent layouts, only one visible at a time — each needs its own
  // observer, since the hidden one never intersects.
  const wideRef = useRevealRef<HTMLDivElement>();
  const narrowRef = useRevealRef<HTMLDivElement>();

  return (
    <div className="relative">
      <div
        ref={wideRef}
        className="reveal hidden lg:flex items-center justify-between gap-2"
      >
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center flex-1 min-w-0">
            <div
              className="reveal-item group flex-1 min-w-0"
              style={{ "--i": index } as React.CSSProperties}
            >
              <div className="glass rounded-xl p-4 text-center border border-border hover:border-brand/50 transition-colors duration-200 cursor-default">
                <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-primary/10 border border-border-strong flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <span className="text-sm font-bold text-primary">
                    {index + 1}
                  </span>
                </div>
                <h4 className="font-semibold text-foreground text-sm mb-1 truncate">
                  {step.label}
                </h4>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {step.description}
                </p>
              </div>
            </div>
            {index < steps.length - 1 && (
              <ArrowRight
                className="w-5 h-5 text-muted-foreground/50 shrink-0 mx-1 hidden xl:block"
                aria-hidden="true"
              />
            )}
          </div>
        ))}
      </div>

      <div ref={narrowRef} className="reveal lg:hidden space-y-3">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className="reveal-item flex items-center gap-4"
            style={{ "--i": index } as React.CSSProperties}
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 border border-border-strong flex items-center justify-center shrink-0">
              <span className="text-sm font-bold text-primary">{index + 1}</span>
            </div>
            <div className="glass rounded-xl p-4 flex-1 border border-border">
              <h4 className="font-semibold text-foreground">{step.label}</h4>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
