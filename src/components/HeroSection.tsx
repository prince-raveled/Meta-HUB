import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReadFlowCanvas } from "@/components/ReadFlowCanvas";
import { ArcMark } from "@/components/RingGlyph";
import { siteConfig } from "@/data/site";
import { softwareVersions } from "@/data/methods";

const facts = [
  { colour: "rgb(var(--hl-cyan))", label: `Study ${siteConfig.studyExample}` },
  { colour: "rgb(var(--hl-magenta))", label: "12-stage reproducible pipeline" },
  { colour: "rgb(var(--hl-lime))", label: `${softwareVersions.length} pinned tool versions` },
];

/**
 * Two columns from `lg`: the statement on the left, and on the right a run
 * of reads moving through the pipeline (ReadFlowCanvas). Below `lg` the run
 * stacks under the text, so phones get the words first.
 *
 * The background is a soft vignette — a faint cyan and magenta haze in the
 * dark theme, warm paper in the light one.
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
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 sm:pt-40 sm:pb-28 lg:pt-44 lg:pb-32">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] xl:gap-16">
          <div className="max-w-3xl">
            <p
              className="intro-item title-card text-[11px] text-eyebrow mb-7"
              style={{ "--i": 0 } as React.CSSProperties}
            >
              Shotgun Metagenomics · Reproducible Workflow
            </p>

            <h1
              id="hero-heading"
              className="intro-item font-display text-[2.6rem] leading-[1.06] sm:text-[3.75rem] sm:leading-[1.03] lg:text-[3.4rem] xl:text-[4rem] font-medium tracking-[-0.02em] text-ink-900 mb-8"
              style={{ "--i": 1 } as React.CSSProperties}
            >
              From raw FASTQ to a defensible result
            </h1>

            <p
              className="intro-item text-lg sm:text-xl lg:text-lg xl:text-xl text-muted-foreground max-w-2xl mb-9 leading-relaxed"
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
                  <ArcMark colour={fact.colour} className="w-4 h-4" />
                  {fact.label}
                </li>
              ))}
            </ul>
          </div>

          <div
            className="intro-item min-w-0"
            style={{ "--i": 5 } as React.CSSProperties}
          >
            <ReadFlowCanvas />
          </div>
        </div>
      </div>
    </section>
  );
}
