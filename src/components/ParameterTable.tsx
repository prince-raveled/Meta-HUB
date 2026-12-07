import { AlertTriangle } from "lucide-react";
import type { Parameter } from "@/types";

interface ParameterTableProps {
  parameters: Parameter[];
  caption?: string;
}

/**
 * Flags with the reason they are set that way. Parameters marked `sensitive`
 * change the biological result, not just the runtime — those are the ones a
 * reviewer will ask about.
 */
export function ParameterTable({ parameters, caption }: ParameterTableProps) {
  return (
    <figure className="my-6">
      <div className="overflow-hidden rounded-xl border border-border">
        <table className="stack-table w-full text-sm border-collapse">
          <caption className="sr-only">
            {caption ?? "Command-line parameters and their rationale"}
          </caption>
          <thead>
            <tr className="bg-surface border-b border-border">
              <th
                scope="col"
                className="text-left p-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider w-[22%]"
              >
                Flag
              </th>
              <th
                scope="col"
                className="text-left p-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider w-[16%]"
              >
                Value
              </th>
              <th
                scope="col"
                className="text-left p-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider"
              >
                Why
              </th>
            </tr>
          </thead>
          <tbody>
            {parameters.map((param) => (
              <tr
                key={param.flag}
                className="border-b border-border last:border-0 align-top hover:bg-surface"
              >
                <td className="p-3">
                  <code className="font-mono text-[13px] text-ink-700">
                    {param.flag}
                  </code>
                  {param.sensitive && (
                    <span
                      className="ml-2 inline-flex items-center gap-1 text-[10px] font-medium text-ink-700 align-middle"
                      title="Changing this changes the biological result, not just the runtime"
                    >
                      <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                      result-affecting
                    </span>
                  )}
                </td>
                <td data-label="Value" className="p-3 font-mono text-[13px] text-brand-strong">
                  {param.value ?? "n/a"}
                </td>
                <td data-label="Why" className="p-3 text-foreground/90 leading-relaxed">
                  {param.rationale}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && (
        <figcaption className="mt-2 text-xs text-muted-foreground">{caption}</figcaption>
      )}
    </figure>
  );
}
