"use client";

import { useState, useCallback } from "react";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function CopyButton({
  text,
  label,
  copiedLabel = "Copied",
  className,
}: {
  text: string;
  label: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable (insecure origin, or permission denied) */
    }
  }, [text]);

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary",
        copied
          ? "text-ink-700 border-ink-400 bg-ink-600/10"
          : "text-muted-foreground border-border bg-surface hover:text-foreground hover:bg-surface",
        className
      )}
    >
      {copied ? (
        <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
      ) : (
        <Copy className="w-3 h-3 shrink-0" aria-hidden="true" />
      )}
      {copied ? copiedLabel : label}
    </button>
  );
}
