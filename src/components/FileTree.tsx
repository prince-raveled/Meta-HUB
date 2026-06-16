import { FolderTree } from "lucide-react";

interface FileTreeProps {
  lines: string[];
  title?: string;
}

export function FileTree({ lines, title = "File structure" }: FileTreeProps) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-black/40 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.06] bg-white/[0.03]">
        <FolderTree className="w-4 h-4 text-accent" />
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {title}
        </span>
      </div>
      <pre className="p-4 text-xs sm:text-sm font-mono text-[#c9b8a8] leading-relaxed overflow-x-auto">
        {lines.join("\n")}
      </pre>
    </div>
  );
}
