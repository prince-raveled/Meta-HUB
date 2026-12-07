import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  id: string;
  /** Section number on the page, e.g. "03". Omitted where the section stands alone. */
  index?: string;
  /** An optional label beside the number, e.g. "Primary literature". */
  label?: string;
  title: React.ReactNode;
  /** The standfirst under the title. */
  children?: React.ReactNode;
  className?: string;
}

/**
 * Section heading set like a paper rather than a landing page: left-aligned,
 * numbered (§ 03), with the title, a short accent rule and the standfirst.
 * Replaces the centred title-and-subtitle block, which every template site
 * shares.
 */
export function SectionHeading({ id, index, label, title, children, className }: SectionHeadingProps) {
  return (
    <header className={cn("mb-12 max-w-3xl", className)}>
      {(index || label) && (
        <p className="mb-4 flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-eyebrow">
          {index && <span aria-hidden="true">§ {index}</span>}
          {index && label && <span aria-hidden="true" className="h-px w-8 bg-border-strong" />}
          {label && <span className="uppercase">{label}</span>}
        </p>
      )}
      <h2
        id={id}
        className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.01em] text-foreground mb-4"
      >
        {title}
      </h2>
      <span className="section-rule mb-5" aria-hidden="true" />
      {children && <p className="text-lg text-muted-foreground leading-relaxed">{children}</p>}
    </header>
  );
}
