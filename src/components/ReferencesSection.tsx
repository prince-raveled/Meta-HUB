import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { references } from "@/data/references";

/** Orientation reading — the papers worth having open while running the pipeline. */
const FEATURED = [
  "quince2017",
  "compositional",
  "metaphlan4",
  "biobakery3",
  "cami2",
  "nearing2022",
];

export function ReferencesSection() {
  const featured = FEATURED.map((id) =>
    references.find((r) => r.id === id)
  ).filter((r): r is NonNullable<typeof r> => Boolean(r));

  return (
    <section className="py-20 sm:py-28" aria-labelledby="references-heading">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-strong mb-3">
            Primary literature
          </p>
          <h2
            id="references-heading"
            className="text-3xl sm:text-4xl font-bold text-foreground mb-4"
          >
            Start with these six
          </h2>
          <p className="text-lg text-foreground/90 leading-relaxed">
            Method choices should be justified from the literature rather than
            from tool documentation. These are the papers that shaped the
            decisions on this site.
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid gap-4 sm:grid-cols-2 mb-10">
          {featured.map((ref) => (
            <a
              key={ref.id}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass glass-hover rounded-xl p-5 border border-border group flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-foreground text-sm leading-snug group-hover:text-brand-strong transition-colors">
                  {ref.title}
                </h3>
                <ExternalLink className="w-4 h-4 text-subtle shrink-0 group-hover:text-brand" />
              </div>
              <p className="text-xs text-muted-foreground">
                {ref.authors[0]}
                {ref.authors.length > 1 && " et al."} · {ref.venue} · {ref.year}
              </p>
              {ref.note && (
                <p className="text-xs text-muted-foreground leading-relaxed italic mt-1">
                  {ref.note}
                </p>
              )}
              {ref.doi && (
                <p className="text-[11px] font-mono text-brand-strong/80 mt-auto pt-1">
                  doi:{ref.doi}
                </p>
              )}
            </a>
          ))}
        </div>

        <div className="max-w-4xl mx-auto text-center">
          <Link
            href="/methods#bibliography"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-brand-strong transition-colors"
          >
            Full bibliography — {references.length} sources, BibTeX export
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
