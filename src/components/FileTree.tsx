import { FolderTree } from "lucide-react";

interface FileTreeProps {
  lines: string[];
  title?: string;
}

export function FileTree({ lines, title = "File structure" }: FileTreeProps) {
  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-paper-50">
        <FolderTree className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
        <span className="text-[11px] font-medium uppercase tracking-wider text-subtle">
          {title}
        </span>
      </div>
      <pre className="p-4 text-xs sm:text-[13px] font-mono text-foreground/80 leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
        {lines.join("\n")}
      </pre>
    </div>
  );
}
