import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Terminal,
  AlertTriangle,
  Download,
  Sliders,
  GitCompareArrows,
  ScanSearch,
} from "lucide-react";
import { CodeBlockList } from "@/components/CodeBlock";
import { ParameterTable } from "@/components/ParameterTable";
import { Callout } from "@/components/Callout";
import { CitationList } from "@/components/Citation";
import { tools } from "@/data/content";
import type { Metadata } from "next";

interface ToolPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return tools.map((tool) => ({ id: tool.id }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { id } = await params;
  const tool = tools.find((t) => t.id === id);
  if (!tool) return { title: "Not Found" };
  return {
    title: tool.name,
    description: tool.shortDescription,
  };
}

function DocSection({
  title,
  icon,
  lede,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  lede?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-12">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      </div>
      {lede && (
        <p className="text-sm text-muted-foreground leading-relaxed mb-4 max-w-prose">
          {lede}
        </p>
      )}
      {children}
    </section>
  );
}

export default async function ToolDetailPage({ params }: ToolPageProps) {
  const { id } = await params;
  const tool = tools.find((t) => t.id === id);

  if (!tool) {
    notFound();
  }

  return (
    <div className="page-atmo pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Tools
          </Link>

          <header className="mb-12">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-brass-800 border border-border-strong">
                {tool.category}
              </span>
              {tool.version && (
                <span className="inline-block px-3 py-1 rounded-full text-xs font-mono bg-surface text-foreground/90 border border-border">
                  v{tool.version}
                </span>
              )}
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4 tracking-tight">
              {tool.name}
            </h1>
            <p className="text-lg text-foreground/90 leading-relaxed">
              {tool.shortDescription}
            </p>
            {tool.citations && (
              <div className="mt-5">
                <p className="text-[11px] uppercase tracking-wider text-subtle mb-2">
                  Cite as
                </p>
                <CitationList ids={tool.citations} />
              </div>
            )}
          </header>

          <DocSection title="Overview">
            <p className="text-foreground/90 leading-relaxed">{tool.description}</p>
          </DocSection>

          <DocSection title="Why this tool">
            <p className="text-foreground/90 leading-relaxed">{tool.whyUse}</p>
          </DocSection>

          <DocSection
            title="Installation"
            icon={<Download className="w-5 h-5 text-primary" />}
          >
            <CodeBlockList commands={tool.installation} />
          </DocSection>

          <DocSection
            title="Commands"
            icon={<Terminal className="w-5 h-5 text-primary" />}
          >
            <CodeBlockList commands={tool.commands} />
          </DocSection>

          {tool.parameters && tool.parameters.length > 0 && (
            <DocSection
              title="Parameters"
              icon={<Sliders className="w-5 h-5 text-ink-600" />}
              lede="Every flag with the reason it is set that way. Flagged rows change the biological result, not just the runtime — those are the ones you will be asked to justify."
            >
              <ParameterTable parameters={tool.parameters} />
            </DocSection>
          )}

          <DocSection
            title="Reading the output"
            icon={<ScanSearch className="w-5 h-5 text-ink-600" />}
          >
            <p className="text-foreground/90 leading-relaxed">
              {tool.outputInterpretation}
            </p>
          </DocSection>

          {tool.caveats && tool.caveats.length > 0 && (
            <DocSection title="Caveats & known biases">
              {tool.caveats.map((caveat) => (
                <Callout key={caveat} variant="pitfall">
                  <p>{caveat}</p>
                </Callout>
              ))}
            </DocSection>
          )}

          {tool.alternatives && tool.alternatives.length > 0 && (
            <DocSection
              title="Alternatives"
              icon={<GitCompareArrows className="w-5 h-5 text-brand" />}
              lede="Tool choice is a methodological decision. These are the substitutes worth considering, and the conditions that favour each."
            >
              <ul className="space-y-3">
                {tool.alternatives.map((alt) => (
                  <li
                    key={alt.name}
                    className="rounded-xl border border-border bg-surface p-4"
                  >
                    <p className="font-medium text-foreground text-sm mb-1">
                      {alt.name}
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {alt.when}
                    </p>
                  </li>
                ))}
              </ul>
            </DocSection>
          )}

          <DocSection
            title="Common errors"
            icon={<AlertTriangle className="w-5 h-5 text-ink-600" />}
          >
            <ul className="space-y-3">
              {tool.commonErrors.map((error) => (
                <li key={error} className="flex items-start gap-3 text-foreground/90">
                  <span className="w-1.5 h-1.5 rounded-full bg-ink-500 mt-2 shrink-0" />
                  {error}
                </li>
              ))}
            </ul>
          </DocSection>

          <DocSection title="Documentation">
            <ul className="space-y-2">
              {tool.references.map((ref) => (
                <li key={ref.url}>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:text-brand-strong transition-colors"
                  >
                    {ref.title}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </li>
              ))}
            </ul>
          </DocSection>

          <div className="rounded-xl border border-border bg-surface p-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Pinned versions, QC thresholds, and a citable methods paragraph.
            </p>
            <Link
              href="/methods"
              className="text-sm font-medium text-primary hover:text-brand-strong transition-colors whitespace-nowrap"
            >
              Methods &amp; reproducibility →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
