import Link from "next/link";
import { Dna, Target, Heart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "About MetaLearn — a modern education platform for shotgun metagenomics analysis.",
};

const values = [
  {
    icon: Target,
    title: "Mission",
    description:
      "Make shotgun metagenomics accessible to students, researchers, and practitioners through clear, practical education.",
  },
  {
    icon: Dna,
    title: "Approach",
    description:
      "Tool-focused learning with real commands, interpretable outputs, and workflows used in production bioinformatics pipelines.",
  },
  {
    icon: Heart,
    title: "Community",
    description:
      "Built for the open science community — transparent, reproducible, and aligned with best practices in microbiome research.",
  },
];

export default function AboutPage() {
  return (
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            About <span className="text-gradient">MetaLearn</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            A production-quality education platform designed to teach shotgun
            metagenomics from first principles to research-ready analysis.
          </p>
        </div>

        <div className="max-w-3xl mx-auto mb-16">
          <div className="glass rounded-2xl p-8 border border-white/10">
            <p className="text-muted-foreground leading-relaxed mb-4">
              MetaLearn bridges the gap between textbook theory and hands-on
              bioinformatics. Whether you are learning Linux basics or
              profiling microbial communities with MetaPhlAn and HUMAnN, our
              structured curriculum guides you through each step of the
              analysis pipeline.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Built with modern web technologies and a dark biotech aesthetic,
              MetaLearn delivers a premium learning experience optimized for
              clarity, accessibility, and mobile responsiveness.
            </p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto grid gap-6 md:grid-cols-3 mb-16">
          {values.map((value) => (
            <div
              key={value.title}
              className="glass rounded-2xl p-6 border border-white/10"
            >
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 mb-4">
                <value.icon className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-lg font-semibold text-foreground mb-2">
                {value.title}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {value.description}
              </p>
            </div>
          ))}
        </div>

        <div className="max-w-3xl mx-auto text-center">
          <Button variant="glow" size="lg" asChild>
            <Link href="/learn">
              Start Your Journey
              <ArrowRight className="w-5 h-5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
