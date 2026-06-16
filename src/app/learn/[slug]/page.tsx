import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { learnSections } from "@/data/content";
import { CodeBlockList } from "@/components/CodeBlock";
import { FileTree } from "@/components/FileTree";
import type { Metadata } from "next";

interface LearnArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return learnSections.map((section) => ({ slug: section.slug }));
}

export async function generateMetadata({
  params,
}: LearnArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const section = learnSections.find((s) => s.slug === slug);
  if (!section) return { title: "Not Found" };
  return {
    title: section.title,
    description: section.description,
  };
}

export default async function LearnArticlePage({ params }: LearnArticlePageProps) {
  const { slug } = await params;
  const section = learnSections.find((s) => s.slug === slug);

  if (!section) {
    notFound();
  }

  const currentIndex = learnSections.findIndex((s) => s.slug === slug);
  const prevSection = currentIndex > 0 ? learnSections[currentIndex - 1] : null;
  const nextSection =
    currentIndex < learnSections.length - 1 ? learnSections[currentIndex + 1] : null;

  return (
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/learn"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Learn
          </Link>

          <article>
            <header className="mb-10">
              <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
                {section.title}
              </h1>
              <p className="text-lg text-muted-foreground">{section.description}</p>
            </header>

            <div className="space-y-6 mb-10">
              {section.content.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-muted-foreground leading-relaxed text-base sm:text-lg"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {section.commands && section.commands.length > 0 && (
              <section className="mb-10">
                <h2 className="text-sm font-semibold text-primary uppercase tracking-wider mb-4">
                  Commands
                </h2>
                <CodeBlockList commands={section.commands} />
              </section>
            )}

            {section.fileTree && section.fileTree.length > 0 && (
              <section className="mb-10">
                <FileTree lines={section.fileTree} />
              </section>
            )}
          </article>

          <nav
            className="mt-16 flex flex-col sm:flex-row gap-4 justify-between border-t border-white/10 pt-8"
            aria-label="Article navigation"
          >
            {prevSection ? (
              <Link
                href={`/learn/${prevSection.slug}`}
                className="glass rounded-xl p-4 border border-white/[0.08] hover:border-primary/30 transition-colors flex-1"
              >
                <span className="text-xs text-muted-foreground uppercase tracking-wider">
                  Previous
                </span>
                <span className="block text-foreground font-medium mt-1">
                  {prevSection.title}
                </span>
              </Link>
            ) : (
              <div className="flex-1" />
            )}
            {nextSection ? (
              <Link
                href={`/learn/${nextSection.slug}`}
                className="glass rounded-xl p-4 border border-white/[0.08] hover:border-primary/30 transition-colors flex-1 text-right"
              >
                <span className="text-xs text-muted-foreground uppercase tracking-wider">
                  Next
                </span>
                <span className="block text-foreground font-medium mt-1">
                  {nextSection.title}
                </span>
              </Link>
            ) : (
              <div className="flex-1" />
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
