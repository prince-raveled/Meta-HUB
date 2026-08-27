import {
  Info,
  AlertTriangle,
  CircleAlert,
  Lightbulb,
  BookMarked,
} from "lucide-react";
import { cn } from "@/lib/utils";

type CalloutVariant = "note" | "warning" | "pitfall" | "tip" | "citation";

/*
 * Severity is carried by pigment *and* rule weight, so the distinction still
 * survives for readers who cannot separate the hues: a hairline for an aside,
 * a heavy bar for a hazard, a double rule for a pitfall worth stopping at.
 */
const VARIANTS: Record<
  CalloutVariant,
  { icon: typeof Info; label: string; wrapper: string; accent: string }
> = {
  note: {
    icon: Info,
    label: "Note",
    wrapper: "border-l-2 border-l-brass-500 bg-brass-100/70",
    accent: "text-brass-800",
  },
  warning: {
    icon: AlertTriangle,
    label: "Caution",
    wrapper: "border-l-4 border-l-oxblood-600 bg-oxblood-100",
    accent: "text-oxblood-800",
  },
  pitfall: {
    icon: CircleAlert,
    label: "Common pitfall",
    wrapper: "border-l-4 border-l-oxblood-800 border-double bg-oxblood-200/70",
    accent: "text-oxblood-900",
  },
  tip: {
    icon: Lightbulb,
    label: "In practice",
    wrapper: "border-l-2 border-l-verdigris-600 border-dashed bg-verdigris-100",
    accent: "text-verdigris-800",
  },
  citation: {
    icon: BookMarked,
    label: "From the literature",
    wrapper: "border-l-2 border-l-ink-400 border-dotted bg-paper-200/60",
    accent: "text-ink-700",
  },
};

interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Callout({
  variant = "note",
  title,
  children,
  className,
}: CalloutProps) {
  const { icon: Icon, label, wrapper, accent } = VARIANTS[variant];

  return (
    <aside className={cn("p-4 sm:p-5 pl-5 my-6", wrapper, className)}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={cn("w-4 h-4 shrink-0", accent)} aria-hidden="true" />
        <span
          className={cn(
            "text-[11px] font-semibold uppercase tracking-title",
            accent
          )}
        >
          {title ?? label}
        </span>
      </div>
      <div className="text-sm text-foreground/90 leading-relaxed [&>p+p]:mt-3">
        {children}
      </div>
    </aside>
  );
}
