import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Terminal, AlertTriangle } from "lucide-react";
import { CodeBlockList } from "@/components/CodeBlock";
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
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      </div>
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
    <div className="pt-24 pb-20">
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
            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 mb-4">
              {tool.category}
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              {tool.name}
            </h1>
            <p className="text-lg text-muted-foreground">{tool.shortDescription}</p>
          </header>

          <DocSection title="Overview">
            <p className="text-muted-foreground leading-relaxed">{tool.description}</p>
          </DocSection>

          <DocSection title="Why Use It?">
            <p className="text-muted-foreground leading-relaxed">{tool.whyUse}</p>
          </DocSection>

          <DocSection title="Installation">
            <CodeBlockList commands={tool.installation} />
          </DocSection>

          <DocSection title="Commands" icon={<Terminal className="w-5 h-5 text-primary" />}>
            <CodeBlockList commands={tool.commands} />
          </DocSection>

          <DocSection title="Output Interpretation">
            <p className="text-muted-foreground leading-relaxed">
              {tool.outputInterpretation}
            </p>
          </DocSection>

          <DocSection
            title="Common Errors"
            icon={<AlertTriangle className="w-5 h-5 text-amber-400" />}
          >
            <ul className="space-y-3">
              {tool.commonErrors.map((error) => (
                <li
                  key={error}
                  className="flex items-start gap-3 text-muted-foreground"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0" />
                  {error}
                </li>
              ))}
            </ul>
          </DocSection>

          <DocSection title="References">
            <ul className="space-y-2">
              {tool.references.map((ref) => (
                <li key={ref.url}>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:text-cyan-300 transition-colors"
                  >
                    {ref.title}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </li>
              ))}
            </ul>
          </DocSection>
        </div>
      </div>
    </div>
  );
}
