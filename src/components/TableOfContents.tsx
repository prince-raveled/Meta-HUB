"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface TocItem {
  id: string;
  label: string;
}

/**
 * Sticky section index for long reference pages. Highlights the section
 * currently in view so a reader who scrolled in from a deep link knows
 * where they are.
 */
export function TableOfContents({
  items,
  title = "On this page",
  className,
}: {
  items: TocItem[];
  title?: string;
  className?: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      // Top-weighted margin: a heading counts as "current" once it reaches
      // the upper third of the viewport, not when it first peeks in.
      { rootMargin: "-96px 0px -66% 0px", threshold: 0 }
    );

    for (const item of items) {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav
      className={cn("text-sm", className)}
      aria-label="Table of contents"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-subtle mb-3">
        {title}
      </p>
      <ul className="space-y-1 border-l border-border">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={activeId === item.id ? "location" : undefined}
              className={cn(
                "block pl-4 py-1.5 -ml-px border-l transition-colors",
                activeId === item.id
                  ? "border-ink-900 text-ink-900 font-medium"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
              )}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
