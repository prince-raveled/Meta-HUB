"use client";

import { useState, useCallback } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface CodeBlockProps {
  code: string;
  className?: string;
  showCopy?: boolean;
}

export function CodeBlock({ code, className, showCopy = true }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }, [code]);

  return (
    <div className="relative group">
      {showCopy && (
        <button
          type="button"
          onClick={handleCopy}
          className={cn(
            "absolute top-2 right-2 z-10 p-2 rounded-md",
            "bg-white/5 border border-white/10 text-muted-foreground",
            "opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity",
            "hover:text-foreground hover:bg-white/10"
          )}
          aria-label={copied ? "Copied" : "Copy code"}
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      )}
      <pre
        className={cn(
          "text-xs sm:text-sm bg-black/60 rounded-lg p-4 pr-12 overflow-x-auto font-mono",
          "text-[#a8e6cf] border border-white/[0.08] leading-relaxed",
          "scrollbar-thin",
          className
        )}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

interface CodeBlockListProps {
  commands: string[];
}

export function CodeBlockList({ commands }: CodeBlockListProps) {
  const isMultiline = commands.some((c) => c.includes("\n") || commands.length === 1 && c.includes("do"));

  if (isMultiline || commands.join("\n").length > 120) {
    return <CodeBlock code={commands.join("\n")} />;
  }

  return (
    <div className="space-y-3">
      {commands.map((cmd, i) => (
        <CodeBlock key={`${i}-${cmd.slice(0, 24)}`} code={cmd} />
      ))}
    </div>
  );
}
