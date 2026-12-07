import Link from "next/link";
import { Mail } from "lucide-react";
import { GenomeRingMark } from "@/components/GenomeRingMark";
import { navLinks } from "@/data/content";
import { siteConfig } from "@/data/site";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative border-t border-border bg-surface atmo-1" role="contentinfo">
      <div aria-hidden="true" className="absolute inset-x-0 -top-px h-px bg-band-rule opacity-80" />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <GenomeRingMark className="w-7 h-7" />
              <span className="font-display text-[19px] font-medium tracking-[0.02em] text-ink-900">
                MetaLearn
              </span>
            </Link>
            <p className="text-muted-foreground text-sm max-w-md leading-relaxed mb-4">
              A learning guide for shotgun metagenomics — from NCBI downloads and
              micromamba setup through MetaPhlAn taxonomy and HUMAnN functional profiling.
            </p>
            <p className="text-xs text-muted-foreground">
              For tool-specific help, visit each tool&apos;s official GitHub repo on the{" "}
              <Link href={siteConfig.toolsPageHref} className="text-brand-strong hover:underline">
                Tools page
              </Link>
              . Questions about this site?{" "}
              <a href={`mailto:${siteConfig.contactEmail}`} className="text-brand-strong hover:underline">
                {siteConfig.contactEmail}
              </a>
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">
              Navigation
            </h3>
            <ul className="space-y-2">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-brand-strong transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">
              Resources
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/learn"
                  className="text-sm text-muted-foreground hover:text-brand-strong transition-colors"
                >
                  Learning Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/tools"
                  className="text-sm text-muted-foreground hover:text-brand-strong transition-colors"
                >
                  Tool Documentation & GitHub Links
                </Link>
              </li>
              <li>
                <Link
                  href="/workflow"
                  className="text-sm text-muted-foreground hover:text-brand-strong transition-colors"
                >
                  Pipeline Explorer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {currentYear} {siteConfig.name}. Built for metagenomics education.
          </p>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-brand-strong transition-colors"
            aria-label="Email contact"
          >
            <Mail className="w-5 h-5" />
            {siteConfig.contactEmail}
          </a>
        </div>
      </div>
    </footer>
  );
}
