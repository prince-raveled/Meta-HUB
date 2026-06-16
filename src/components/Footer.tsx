import Link from "next/link";
import { Dna, Mail } from "lucide-react";
import { navLinks } from "@/data/content";
import { siteConfig } from "@/data/site";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-black/40" role="contentinfo">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                <Dna className="w-5 h-5 text-cyan-400" />
              </div>
              <span className="text-lg font-bold">
                <span className="text-gradient">Meta</span>
                <span className="text-foreground">Learn</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm max-w-md leading-relaxed mb-4">
              A learning guide for shotgun metagenomics — from NCBI downloads and
              micromamba setup through MetaPhlAn taxonomy and HUMAnN functional profiling.
            </p>
            <p className="text-xs text-muted-foreground">
              For tool-specific help, visit each tool&apos;s official GitHub repo on the{" "}
              <Link href={siteConfig.toolsPageHref} className="text-cyan-400 hover:underline">
                Tools page
              </Link>
              . Questions about this site?{" "}
              <a href={`mailto:${siteConfig.contactEmail}`} className="text-cyan-400 hover:underline">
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
                    className="text-sm text-muted-foreground hover:text-cyan-300 transition-colors"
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
                  className="text-sm text-muted-foreground hover:text-cyan-300 transition-colors"
                >
                  Learning Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/tools"
                  className="text-sm text-muted-foreground hover:text-cyan-300 transition-colors"
                >
                  Tool Documentation & GitHub Links
                </Link>
              </li>
              <li>
                <Link
                  href="/workflow"
                  className="text-sm text-muted-foreground hover:text-cyan-300 transition-colors"
                >
                  Pipeline Explorer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {currentYear} {siteConfig.name}. Built for metagenomics education.
          </p>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-cyan-300 transition-colors"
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
