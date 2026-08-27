import Link from "next/link";
import { ArrowRight, Database, GitBranch, ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/site";
import { softwareVersions } from "@/data/methods";

const facts = [
  { icon: Database, label: `Study ${siteConfig.studyExample}` },
  { icon: GitBranch, label: "12-stage reproducible pipeline" },
  { icon: ScrollText, label: `${softwareVersions.length} pinned tool versions` },
];

/**
 * The background is a soft vignette — brighter at the top, falling off at the
 * edges, the way light sits on a projected frame. It replaces the rotating
 * photo carousel and particle canvas, which between them needed three stacked
 * scrims to keep the headline legible.
 *
 * The intro animates with a CSS keyframe rather than the observer used further
 * down the page. It is above the fold, so there is nothing to wait for — and a
 * pure-CSS animation needs no JS, cannot desync from hydration, and its `both`
 * fill-mode leaves it at the visible end state regardless.
 */
export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden bg-band-wash"
      aria-labelledby="hero-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-36 pb-24 sm:pt-44 sm:pb-32">
        <div className="max-w-3xl">
          <p
            className="intro-item title-card text-[11px] text-ink-500 mb-7"
            style={{ "--i": 0 } as React.CSSProperties}
          >
            Shotgun Metagenomics · Reproducible Workflow
          </p>

          <h1
            id="hero-heading"
            className="intro-item font-display text-[2.9rem] leading-[1.06] sm:text-[4.25rem] sm:leading-[1.02] font-medium tracking-[-0.02em] text-ink-900 mb-8"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            From raw FASTQ to a defensible result
          </h1>

          <p
            className="intro-item text-lg sm:text-xl text-muted-foreground max-w-2xl mb-9 leading-relaxed"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            A complete shotgun metagenomics pipeline documented the way a
            methods section should be: every command, every parameter with the
            reason it is set, the thresholds that gate each stage, and an honest
            account of what the data cannot support.
          </p>

          <div
            className="intro-item flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-12"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            <Button variant="glow" size="lg" asChild>
              <Link href="/workflow">
                Open the pipeline
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/methods">Methods &amp; reproducibility</Link>
            </Button>
          </div>

          <ul
            className="intro-item flex flex-wrap items-center gap-x-6 gap-y-3 pt-8 border-t border-border-strong/60"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            {facts.map((fact) => (
              <li
                key={fact.label}
                className="flex items-center gap-2 text-[13px] text-muted-foreground"
              >
                <fact.icon
                  className="w-4 h-4 text-brand shrink-0"
                  aria-hidden="true"
                />
                {fact.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
