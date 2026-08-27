import { cn } from "@/lib/utils";

/**
 * The site mark: rod-shaped bacilli, matching `app/icon.svg`.
 *
 * Drawn in `currentColor` at stepped opacities rather than fixed ink values,
 * so it inherits whatever it sits on — paper in the header and footer, and it
 * would invert correctly on a dark surface without a second asset.
 *
 * The favicon carries small highlight dots; those are omitted here. At the
 * ~20px this renders at they resolve to under a pixel and only muddy the
 * silhouette. Geometry is otherwise identical, so the two read as one mark.
 */
export function BacilliMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("shrink-0", className)}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <g transform="rotate(-36 32 32)">
        <rect x="10" y="12" width="42" height="13" rx="6.5" />
        <rect x="4" y="30" width="26" height="12" rx="6" opacity="0.72" />
        <rect x="34" y="31" width="24" height="11" rx="5.5" opacity="0.5" />
        <rect x="16" y="47" width="30" height="10" rx="5" opacity="0.88" />
      </g>
    </svg>
  );
}
