import { ExternalLink } from "lucide-react";
import { scientificReferences } from "@/data/site";

export function ReferencesSection() {
  return (
    <section
      className="py-20 sm:py-28"
      aria-labelledby="references-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 max-w-3xl mx-auto">
          <h2
            id="references-heading"
            className="text-3xl sm:text-4xl font-bold text-foreground mb-4"
          >
            Key References
          </h2>
          <p className="text-lg text-muted-foreground">
            Benchmarking papers and tool documentation cited in the Metapipeline
            workflow — MetaPhlAn outperforms BLAST and MEGAN5 in precision and speed.
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid gap-4 sm:grid-cols-2">
          {scientificReferences.map((ref) => (
            <a
              key={ref.title}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass glass-hover rounded-xl p-5 border border-white/10 group flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-foreground text-sm leading-snug group-hover:text-cyan-300 transition-colors">
                  {ref.title}
                </h3>
                <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-cyan-400" />
              </div>
              <p className="text-xs text-muted-foreground">{ref.authors}</p>
              {"doi" in ref && ref.doi && (
                <p className="text-xs font-mono text-cyan-400/70">DOI: {ref.doi}</p>
              )}
              {"pmid" in ref && ref.pmid && (
                <p className="text-xs font-mono text-cyan-400/70">PMID: {ref.pmid}</p>
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
