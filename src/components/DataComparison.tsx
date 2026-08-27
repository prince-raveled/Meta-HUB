"use client";

import { sequencingComparison, humannModeComparison } from "@/data/site";
import { useRevealRef } from "@/components/Reveal";

export function SequencingComparison() {
  const ref = useRevealRef<HTMLTableSectionElement>();
  return (
    <section className="py-20 sm:py-28" aria-labelledby="seq-compare-heading">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 max-w-3xl mx-auto">
          <h2
            id="seq-compare-heading"
            className="text-3xl sm:text-4xl font-bold text-foreground mb-4"
          >
            Amplicon vs Shotgun
          </h2>
          <p className="text-lg text-muted-foreground">
            Metagenomics sequences everything directly from the environment —
            revealing who is present and what they can do without culturing in the lab.
          </p>
        </div>

        <div className="max-w-4xl mx-auto overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="bg-surface border-b border-border">
                <th className="text-left p-4 font-semibold text-muted-foreground">Aspect</th>
                <th className="text-left p-4 font-semibold text-ink-700">Amplicon (16S)</th>
                <th className="text-left p-4 font-semibold text-brand-strong">Shotgun</th>
              </tr>
            </thead>
            <tbody ref={ref} className="reveal">
              {sequencingComparison.map((row, i) => (
                <tr
                  key={row.aspect}
                  style={{ "--i": i } as React.CSSProperties}
                  className="reveal-item border-b border-border hover:bg-surface"
                >
                  <td className="p-4 font-medium text-foreground">{row.aspect}</td>
                  <td className="p-4 text-muted-foreground">{row.amplicon}</td>
                  <td className="p-4 text-foreground/90">{row.shotgun}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function HumannModeComparison() {
  return (
    <section
      className="py-20 sm:py-28 bg-wash-sky"
      aria-labelledby="humann-compare-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 max-w-3xl mx-auto">
          <h2
            id="humann-compare-heading"
            className="text-3xl sm:text-4xl font-bold text-foreground mb-4"
          >
            HUMAnN: Full vs Protein-Only Mode
          </h2>
          <p className="text-lg text-muted-foreground">
            After running MetaPhlAn externally, use{" "}
            <code className="text-brand-strong text-sm">--bypass-prescreen --bypass-nucleotide-search</code>{" "}
            for laptop-friendly functional profiling. You retain gene families and pathways
            but lose species-resolved nucleotide mapping.
          </p>
        </div>

        <div className="max-w-3xl mx-auto overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="bg-surface border-b border-border">
                <th className="text-left p-4 font-semibold text-muted-foreground">Feature</th>
                <th className="text-center p-4 font-semibold text-ink-700">Full HUMAnN</th>
                <th className="text-center p-4 font-semibold text-brand-strong">Protein-only</th>
              </tr>
            </thead>
            <tbody>
              {humannModeComparison.map((row) => (
                <tr
                  key={row.feature}
                  className="border-b border-border hover:bg-surface"
                >
                  <td className="p-4 font-medium text-foreground">{row.feature}</td>
                  <td className="p-4 text-center text-muted-foreground">{row.full}</td>
                  <td className="p-4 text-center text-foreground/90">{row.proteinOnly}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
