"use client";

import { useState, useCallback, useMemo } from "react";
import { Check, Copy, WrapText, Terminal } from "lucide-react";
import { useRevealRef } from "@/components/Reveal";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ *
 * Minimal shell tokenizer.
 *
 * Content is authored in-repo, so this only has to be good enough to
 * make long commands scannable — flags, variables, strings and paths
 * are what a reader's eye needs to find. Tokens render as React nodes,
 * never as raw HTML.
 * ------------------------------------------------------------------ */

type TokenKind =
  | "comment"
  | "string"
  | "variable"
  | "flag"
  | "operator"
  | "command"
  | "number"
  | "plain";

interface Token {
  text: string;
  kind: TokenKind;
}

const RULES: ReadonlyArray<{ kind: TokenKind; re: RegExp }> = [
  { kind: "string", re: /^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'/ },
  { kind: "variable", re: /^\$\{[^}]*\}|^\$[A-Za-z_][A-Za-z0-9_]*|^\$[0-9?@]/ },
  { kind: "flag", re: /^--?[A-Za-z][A-Za-z0-9_-]*/ },
  { kind: "operator", re: /^(?:\|\||&&|[|><;]|\\$)/ },
  { kind: "number", re: /^\d+(?:\.\d+)?\b/ },
];

const WORD = /^[A-Za-z_][A-Za-z0-9_.-]*/;

function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];
  let pos = 0;
  let plain = "";
  // Only the first bare word on a line is a command name.
  let expectCommand = true;

  const flush = () => {
    if (plain) {
      tokens.push({ text: plain, kind: "plain" });
      plain = "";
    }
  };

  while (pos < line.length) {
    const rest = line.slice(pos);

    // `#` opens a comment only at the start of a word.
    if (rest[0] === "#" && (pos === 0 || /\s/.test(line[pos - 1]))) {
      flush();
      tokens.push({ text: rest, kind: "comment" });
      return tokens;
    }

    const rule = RULES.find((r) => r.re.test(rest));
    if (rule) {
      const [match] = rule.re.exec(rest)!;
      flush();
      tokens.push({ text: match, kind: rule.kind });
      pos += match.length;
      if (rule.kind === "operator") expectCommand = true;
      continue;
    }

    if (expectCommand) {
      const word = WORD.exec(rest);
      // A leading `NAME=value` is an assignment, not a command.
      if (word && rest[word[0].length] !== "=") {
        flush();
        tokens.push({ text: word[0], kind: "command" });
        pos += word[0].length;
        expectCommand = false;
        continue;
      }
    }

    if (!/\s/.test(rest[0])) expectCommand = false;
    plain += rest[0];
    pos += 1;
  }

  flush();
  return tokens;
}

/*
 * Syntax colours drawn from the page pigments, not a stock terminal theme:
 * brass for the command and its arguments, verdigris for flags, oxblood for
 * literals. Muted enough to read as aged ink on the near-black surface rather
 * than as a rainbow — weight and italic still carry part of the hierarchy.
 * Every shade clears 4.5:1 on ink-950.
 */
const TOKEN_CLASS: Record<TokenKind, string> = {
  command: "text-brass-400 font-bold",
  flag: "text-verdigris-500",
  variable: "text-brass-300 font-medium",
  string: "text-paper-300 italic",
  number: "text-oxblood-500",
  operator: "text-ink-200",
  plain: "text-paper-400",
  comment: "text-ink-300 italic",
};

/* ------------------------------------------------------------------ */

interface CodeBlockProps {
  code: string;
  className?: string;
  showCopy?: boolean;
  /** Shown in the header, e.g. "bash" or "R". */
  language?: string;
  /** Shown in the header when the block is a file rather than a command. */
  filename?: string;
  /** One-line explanation rendered under the block. */
  caption?: string;
  showLineNumbers?: boolean;
  /** Disable highlighting for non-shell content (file trees, tool output). */
  highlight?: boolean;
}

export function CodeBlock({
  code,
  className,
  showCopy = true,
  language = "bash",
  filename,
  caption,
  showLineNumbers,
  highlight = true,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [wrapped, setWrapped] = useState(false);

  const lines = useMemo(() => code.split("\n"), [code]);
  const numbered = showLineNumbers ?? lines.length > 3;

  const tokenLines = useMemo(
    () => (highlight ? lines.map(tokenizeLine) : null),
    [lines, highlight]
  );

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable (insecure origin, or permission denied) */
    }
  }, [code]);

  const gutterWidth = `${String(lines.length).length + 1}ch`;

  const revealRef = useRevealRef<HTMLElement>();

  /*
   * Lines cascade in like a terminal printing. The per-line delay shrinks as
   * the block grows, so a 40-line script never takes longer to arrive than a
   * 6-line one — the effect should register, not be sat through.
   */
  const lineStagger = Math.min(20, 400 / Math.max(lines.length, 1));

  return (
    <figure
      ref={revealRef}
      className="reveal my-4"
      style={{ "--line-stagger": `${lineStagger}ms` } as React.CSSProperties}
    >
      <div className="rounded-xl border border-code-border bg-code overflow-hidden">
        <div className="flex items-center gap-2 px-3 py-2 border-b border-code-border bg-code-head">
          <Terminal
            className="w-3.5 h-3.5 text-ink-300 shrink-0"
            aria-hidden="true"
          />
          <span className="text-[11px] font-mono uppercase tracking-widest text-ink-200 truncate">
            {filename ?? language}
          </span>
          <div className="ml-auto flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setWrapped((w) => !w)}
              className={cn(
                "p-1.5 rounded-md transition-colors",
                "hover:bg-paper-400/15 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass-500",
                wrapped ? "text-brass-400" : "text-ink-200 hover:text-paper-100"
              )}
              aria-pressed={wrapped}
              aria-label="Toggle line wrapping"
              title="Toggle line wrapping"
            >
              <WrapText className="w-3.5 h-3.5" />
            </button>
            {showCopy && (
              <button
                type="button"
                onClick={handleCopy}
                className={cn(
                  "flex items-center gap-1.5 px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors",
                  "hover:bg-paper-400/15 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brass-500",
                  copied ? "text-verdigris-500" : "text-ink-200 hover:text-paper-100"
                )}
                aria-label={copied ? "Copied to clipboard" : "Copy to clipboard"}
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span aria-hidden="true">{copied ? "Copied" : "Copy"}</span>
              </button>
            )}
          </div>
        </div>

        <pre
          className={cn(
            "text-xs sm:text-[13px] p-4 font-mono leading-[1.7] scrollbar-thin",
            wrapped ? "whitespace-pre-wrap break-words" : "overflow-x-auto",
            className
          )}
        >
          <code className="block">
            {lines.map((line, i) => (
              <span
                key={i}
                className="reveal-line block min-h-[1.7em]"
                style={{ "--i": i } as React.CSSProperties}
              >
                {numbered && (
                  <span
                    className="inline-block select-none text-right pr-3 text-ink-400 tabular-nums"
                    style={{ width: gutterWidth }}
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                )}
                {tokenLines
                  ? tokenLines[i].map((token, j) => (
                      <span key={j} className={TOKEN_CLASS[token.kind]}>
                        {token.text}
                      </span>
                    ))
                  : <span className="text-paper-400">{line}</span>}
              </span>
            ))}
          </code>
        </pre>
      </div>
      {caption && (
        <figcaption className="mt-2 text-xs text-muted-foreground leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

interface CodeBlockListProps {
  commands: string[];
  language?: string;
  caption?: string;
}

/**
 * Renders a command list as a single block. Splitting it into separate blocks
 * broke multi-line constructs (for-loops, backslash continuations) into
 * fragments that could not be copied and run.
 */
export function CodeBlockList({
  commands,
  language,
  caption,
}: CodeBlockListProps) {
  return (
    <CodeBlock code={commands.join("\n")} language={language} caption={caption} />
  );
}
