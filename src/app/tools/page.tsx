import Link from "next/link";
import { Wrench, ChevronRight } from "lucide-react";
import { tools } from "@/data/content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tools",
  description:
    "Documentation for FastQC, fastp, MultiQC, MetaPhlAn, and HUMAnN — installation, commands, and interpretation.",
};

export default function ToolsPage() {
  return (
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Tool <span className="text-gradient">Documentation</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Comprehensive guides for each tool in the metagenomics pipeline —
            overview, installation, commands, output interpretation, and common
            errors.
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid gap-4">
          {tools.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.id}`}
              className="group glass rounded-2xl p-6 border border-white/10 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 flex items-center gap-4"
            >
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-colors shrink-0">
                <Wrench className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                  {tool.name}
                </h2>
                <p className="text-muted-foreground text-sm mt-1">
                  {tool.shortDescription}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
