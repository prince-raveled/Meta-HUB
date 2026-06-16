import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";
import { learnSections } from "@/data/content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Learn",
  description:
    "Documentation-style learning portal for shotgun metagenomics — from fundamentals to quality control.",
};

export default function LearnPage() {
  return (
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Learning <span className="text-gradient">Portal</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Structured documentation covering metagenomics fundamentals,
            sequencing concepts, and essential bioinformatics skills.
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid gap-4">
          {learnSections.map((section) => (
            <Link
              key={section.id}
              href={`/learn/${section.slug}`}
              className="group glass rounded-2xl p-6 border border-white/10 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 flex items-center gap-4"
            >
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-colors shrink-0">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                  {section.title}
                </h2>
                <p className="text-muted-foreground text-sm mt-1">
                  {section.description}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </Link>
          ))}
        </div>

        <div className="max-w-4xl mx-auto mt-12 glass rounded-2xl p-6 border border-white/10">
          <h2 className="text-lg font-semibold text-foreground mb-2">
            MDX-Ready Architecture
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            This learning portal is structured for MDX content expansion. Each
            section maps to a slug-based route with typed content interfaces,
            ready for rich markdown components, code blocks, and interactive
            exercises as the curriculum grows.
          </p>
        </div>
      </div>
    </div>
  );
}
