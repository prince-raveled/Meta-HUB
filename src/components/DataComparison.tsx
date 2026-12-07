"use client";

import { sequencingComparison, humannModeComparison } from "@/data/site";
import { useRevealRef } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";

export function SequencingComparison({ index }: { index?: string }) {
  const ref = useRevealRef<HTMLTableSectionElement>();
  return (
    <section className="py-20 sm:py-28 atmo-1" aria-labelledby="seq-compare-heading">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading id="seq-compare-heading" index={index} title="Amplicon vs Shotgun">
          Metagenomics sequences everything directly from the environment —
          revealing who is present and what they can do without culturing in the lab.
        </SectionHeading>

        <div className="max-w-4xl overflow-hidden rounded-2xl border border-border">
          <table className="stack-table w-full text-sm">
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
                  <td data-label="Amplicon (16S)" className="p-4 text-muted-foreground">{row.amplicon}</td>
                  <td data-label="Shotgun" className="p-4 text-foreground/90">{row.shotgun}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function HumannModeComparison({ index }: { index?: string }) {
  return (
    <section
      className="py-20 sm:py-28 bg-wash-sky atmo-3"
      aria-labelledby="humann-compare-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading id="humann-compare-heading" index={index} title="HUMAnN: Full vs Protein-Only Mode">
          After running MetaPhlAn externally, use{" "}
          <code className="text-brand-strong text-sm">--bypass-prescreen --bypass-nucleotide-search</code>{" "}
          for laptop-friendly functional profiling. You retain gene families and pathways
          but lose species-resolved nucleotide mapping.
        </SectionHeading>

        <div className="max-w-3xl overflow-hidden rounded-2xl border border-border">
          <table className="stack-table w-full text-sm">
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
                  <td data-label="Full HUMAnN" className="p-4 text-center text-muted-foreground">{row.full}</td>
                  <td data-label="Protein-only" className="p-4 text-center text-foreground/90">{row.proteinOnly}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
