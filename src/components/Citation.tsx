import { ExternalLink } from "lucide-react";
import type { Reference } from "@/types";
import {
  referenceMap,
  formatReference,
  toBibTeX,
  toBibFile,
} from "@/data/references";
import { CopyButton } from "@/components/CopyButton";
import { cn } from "@/lib/utils";

/**
 * Inline citation. Renders as a superscript link to the entry in the
 * bibliography, with the full reference as a tooltip.
 */
export function Cite({ id }: { id: string }) {
  const ref = referenceMap.get(id);
  if (!ref) return null;

  const firstAuthor = ref.authors[0]?.split(" ")[0] ?? ref.key;
  const label =
    ref.authors.length > 1 ? `${firstAuthor} et al., ${ref.year}` : `${firstAuthor}, ${ref.year}`;

  return (
    <a
      href={`#ref-${ref.id}`}
      title={formatReference(ref)}
      className="text-brand hover:text-brand-strong no-underline whitespace-nowrap text-[0.85em] align-baseline"
    >
      ({label})
    </a>
  );
}

/** A row of citations, e.g. under a pipeline step. */
export function CitationList({
  ids,
  className,
}: {
  ids: string[];
  className?: string;
}) {
  const refs = ids
    .map((id) => referenceMap.get(id))
    .filter((r): r is Reference => Boolean(r));

  if (refs.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {refs.map((ref) => (
        <a
          key={ref.id}
          href={ref.url}
          target="_blank"
          rel="noopener noreferrer"
          title={formatReference(ref)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-paper-200 text-ink-700 border border-border-strong hover:bg-paper-300 hover:text-ink-900 transition-colors"
        >
          {ref.authors[0]?.split(" ")[0]}
          {ref.authors.length > 1 && " et al."} {ref.year}
          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

/** One bibliography entry, addressable by `#ref-{id}` for inline citations. */
export function ReferenceEntry({ reference }: { reference: Reference }) {
  const locator = [
    reference.volume && reference.issue
      ? `${reference.volume}(${reference.issue})`
      : reference.volume,
    reference.pages,
  ]
    .filter(Boolean)
    .join(":");

  return (
    <li
      id={`ref-${reference.id}`}
      className="scroll-mt-24 py-4 border-b border-border last:border-0"
    >
      <div className="flex flex-col gap-2">
        <p className="text-sm text-foreground leading-relaxed">
          <span className="text-muted-foreground">
            {reference.authors.length > 3
              ? `${reference.authors.slice(0, 3).join(", ")}, et al.`
              : reference.authors.join(", ")}
            .{" "}
          </span>
          <a
            href={reference.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground hover:text-brand-strong transition-colors"
          >
            {reference.title}
          </a>
          <span className="text-muted-foreground">
            {" "}
            <em>{reference.venue}</em>. {reference.year}
            {locator && `;${locator}`}.
          </span>
        </p>

        {reference.note && (
          <p className="text-xs text-muted-foreground leading-relaxed italic">
            {reference.note}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {reference.doi && (
            <a
              href={`https://doi.org/${reference.doi}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-mono text-brand-strong hover:text-brand-strong transition-colors"
            >
              doi:{reference.doi}
            </a>
          )}
          {reference.pmid && (
            <a
              href={`https://pubmed.ncbi.nlm.nih.gov/${reference.pmid}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-mono text-brand-strong hover:text-brand-strong transition-colors"
            >
              PMID:{reference.pmid}
            </a>
          )}
          <CopyButton text={toBibTeX(reference)} label="BibTeX" />
        </div>
      </div>
    </li>
  );
}

/** Full bibliography grouped by topic, with a whole-file BibTeX export. */
export function Bibliography({
  references: refs,
  groups,
}: {
  references: Reference[];
  groups: ReadonlyArray<{ id: string; label: string }>;
}) {
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center gap-3">
        <CopyButton
          text={toBibFile(refs)}
          label={`Copy all ${refs.length} entries as BibTeX`}
          copiedLabel="Copied .bib to clipboard"
          className="px-3 py-1.5 text-xs"
        />
      </div>

      {groups.map((group) => {
        const groupRefs = refs.filter((r) => r.topic === group.id);
        if (groupRefs.length === 0) return null;

        return (
          <section key={group.id} aria-labelledby={`bib-${group.id}`}>
            <h3
              id={`bib-${group.id}`}
              className="text-xs font-semibold uppercase tracking-[0.15em] text-brand-strong/90 mb-1 pb-2 border-b border-border-strong"
            >
              {group.label}
            </h3>
            <ul>
              {groupRefs.map((ref) => (
                <ReferenceEntry key={ref.id} reference={ref} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
