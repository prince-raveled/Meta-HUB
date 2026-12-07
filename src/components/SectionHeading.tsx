import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  id: string;
  /** A short label above the title, e.g. "Primary literature". */
  label?: string;
  title: React.ReactNode;
  /** The standfirst under the title. */
  children?: React.ReactNode;
  className?: string;
}

/**
 * Section heading set like a journal rather than a landing page: left-aligned,
 * three distinct voices — a small tracked label in sans capitals, the title in
 * the display serif, and a plain sans standfirst. Body copy elsewhere stays in the sans, data in mono.
 */
export function SectionHeading({ id, label, title, children, className }: SectionHeadingProps) {
  return (
    <header className={cn("mb-10 max-w-3xl", className)}>
      {label && (
        <p className="mb-3 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-eyebrow">
          {label}
        </p>
      )}
      <h2
        id={id}
        className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.01em] text-foreground mb-4"
      >
        {title}
      </h2>
      {children && (
        <p className="font-sans text-base sm:text-lg text-muted-foreground leading-relaxed">
          {children}
        </p>
      )}
    </header>
  );
}
