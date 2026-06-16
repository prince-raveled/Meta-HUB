"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface MetagenomicsDiagramProps {
  steps: Array<{ id: string; label: string; description: string }>;
}

export function MetagenomicsDiagram({ steps }: MetagenomicsDiagramProps) {
  return (
    <div className="relative">
      <div className="hidden lg:flex items-center justify-between gap-2">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center flex-1 min-w-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              whileHover={{ scale: 1.05, y: -4 }}
              className="group flex-1 min-w-0"
            >
              <div
                className="glass rounded-xl p-4 text-center border border-white/10 hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 cursor-default"
              >
                <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <span className="text-sm font-bold text-primary">{index + 1}</span>
                </div>
                <h4 className="font-semibold text-foreground text-sm mb-1 truncate">
                  {step.label}
                </h4>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {step.description}
                </p>
              </div>
            </motion.div>
            {index < steps.length - 1 && (
              <ArrowRight
                className="w-5 h-5 text-muted-foreground/50 shrink-0 mx-1 hidden xl:block"
                aria-hidden="true"
              />
            )}
          </div>
        ))}
      </div>

      <div className="lg:hidden space-y-3">
        {steps.map((step, index) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: index * 0.08 }}
            className="flex items-center gap-4"
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <span className="text-sm font-bold text-primary">{index + 1}</span>
            </div>
            <div className="glass rounded-xl p-4 flex-1 border border-white/10">
              <h4 className="font-semibold text-foreground">{step.label}</h4>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
