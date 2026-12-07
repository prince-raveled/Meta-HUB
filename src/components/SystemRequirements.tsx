"use client";

import { Cpu, MemoryStick, HardDrive } from "lucide-react";
import type { SystemRequirementTier } from "@/types";
import { useRevealRef } from "@/components/Reveal";
import { cn } from "@/lib/utils";

const accentStyles = {
  coral: {
    border: "border-primary/25",
    glow: "",
    icon: "text-primary",
    badge: "bg-primary/15 text-brass-800 border-primary/25",
  },
  amber: {
    border: "border-border-strong",
    glow: "",
    icon: "text-ink-700",
    badge: "bg-wash-sky text-ink-700 border-border-strong",
  },
  rose: {
    border: "border-border-strong",
    glow: "",
    icon: "text-ink-700",
    badge: "bg-wash-mint text-ink-700 border-border-strong",
  },
};

interface SystemRequirementsProps {
  tiers: SystemRequirementTier[];
}

export function SystemRequirements({ tiers }: SystemRequirementsProps) {
  const ref = useRevealRef<HTMLDivElement>();
  return (
    <div ref={ref} className="reveal grid grid-cols-1 md:grid-cols-3 gap-6">
      {tiers.map((tier, index) => {
        const styles = accentStyles[tier.accent];
        return (
          <div
            key={tier.id}
            style={{ "--i": index } as React.CSSProperties}
            className={cn(
              "reveal-item glass rounded-2xl p-6 transition-[border-color,box-shadow] duration-200 shadow-card hover:shadow-glow",
              styles.border,
              styles.glow
            )}
          >
            <span
              className={cn(
                "inline-block px-3 py-1 rounded-full text-xs font-medium border mb-4",
                styles.badge
              )}
            >
              {tier.title}
            </span>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <Cpu className={cn("w-5 h-5", styles.icon)} />
                <span className="text-foreground">{tier.cpu}</span>
              </li>
              <li className="flex items-center gap-3">
                <MemoryStick className={cn("w-5 h-5", styles.icon)} />
                <span className="text-foreground">{tier.ram}</span>
              </li>
              <li className="flex items-center gap-3">
                <HardDrive className={cn("w-5 h-5", styles.icon)} />
                <span className="text-foreground">{tier.storage}</span>
              </li>
            </ul>
          </div>
        );
      })}
    </div>
  );
}
