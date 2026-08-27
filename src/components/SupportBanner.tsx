"use client";

import Link from "next/link";
import { Github, Mail, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/site";
import { useRevealRef } from "@/components/Reveal";

export function SupportBanner() {
  const ref = useRevealRef<HTMLElement>();
  return (
    <section
      ref={ref}
      className="reveal relative py-12 sm:py-16"
      aria-labelledby="support-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 sm:p-10">

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="flex gap-4 max-w-2xl">
              <div className="shrink-0 p-2.5 rounded-lg bg-brand-soft border border-brand/25 h-fit">
                <Info className="w-6 h-6 text-brand-strong" />
              </div>
              <div>
                <h2
                  id="support-heading"
                  className="text-xl sm:text-2xl font-bold text-foreground mb-3"
                >
                  Need help or have doubts?
                </h2>
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  This site documents a shotgun metagenomics learning workflow I follow as a
                  user — not official tool documentation. For install issues, flags, updates,
                  or bugs, always check each tool&apos;s official GitHub repository first
                  (e.g. HUMAnN, MultiQC, MetaPhlAn, fastp, FastQC, Bowtie2). If something is
                  still unclear after that, feel free to email me.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Button variant="glow" size="lg" asChild>
                <Link href={siteConfig.toolsPageHref}>
                  <Github className="w-5 h-5" />
                  {siteConfig.toolsPageLabel}
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a href={`mailto:${siteConfig.contactEmail}`}>
                  <Mail className="w-5 h-5" />
                  {siteConfig.contactLabel}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
