"use client";

import { motion } from "framer-motion";
import { Cpu, MemoryStick, HardDrive } from "lucide-react";
import type { SystemRequirementTier } from "@/types";
import { cn } from "@/lib/utils";

const accentStyles = {
  coral: {
    border: "border-primary/25",
    glow: "hover:shadow-primary/15",
    icon: "text-primary",
    badge: "bg-primary/15 text-primary border-primary/25",
  },
  amber: {
    border: "border-accent/25",
    glow: "hover:shadow-accent/15",
    icon: "text-accent",
    badge: "bg-accent/15 text-accent border-accent/25",
  },
  rose: {
    border: "border-rose-glow/25",
    glow: "hover:shadow-rose-glow/15",
    icon: "text-rose-glow",
    badge: "bg-rose-glow/15 text-rose-glow border-rose-glow/25",
  },
};

interface SystemRequirementsProps {
  tiers: SystemRequirementTier[];
}

export function SystemRequirements({ tiers }: SystemRequirementsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {tiers.map((tier, index) => {
        const styles = accentStyles[tier.accent];
        return (
          <motion.div
            key={tier.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className={cn(
              "glass rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] shadow-lg",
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
          </motion.div>
        );
      })}
    </div>
  );
}
