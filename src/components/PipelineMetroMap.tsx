"use client";

import { useMemo } from "react";
import type { WorkflowStep } from "@/types";
import { selectStep, useActiveStep } from "@/lib/useActiveStep";
import {
  LINE_COLOR,
  LINE_LEGEND,
  METRO_DEPOT,
  METRO_TRACKS,
  METRO_VIEWBOX,
  STATIONS,
  assertMetroLayout,
  lineFor,
  type MetroLine,
} from "@/data/metroLayout";
import { cn } from "@/lib/utils";

/*
 * The twelve stages as a subway map. Lines are colour-coded by stage; each
 * station is a link to its step (`#host-removal`), and the selected one glows.
 *
 * From `lg` the stations are placed on a metro diagram: an SVG draws the
 * lines (decorative, hidden from assistive tech) and the stations are a real
 * ordered list of links laid over it, so labels are crisp text and the tab
 * order follows the pipeline. Below `lg` the same list becomes a vertical
 * strip map, the way a line is printed above a train door.
 */

type Station = Pick<WorkflowStep, "id" | "name" | "shortDescription" | "stage">;

const { width: W, height: H } = METRO_VIEWBOX;

function pct(value: number, of: number) {
  return `${(value / of) * 100}%`;
}

/** Brings the step's detail into view when the map is far from it. */
function revealStep(id: string) {
  requestAnimationFrame(() => {
    const target =
      document.getElementById(`step-detail-${id}`) ??
      document.getElementById("step-explorer");
    if (!target) return;
    const top = target.getBoundingClientRect().top;
    if (top > 72 && top < window.innerHeight * 0.6) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
}

function StationMarker({ colour, active }: { colour: string; active: boolean }) {
  return (
    <>
      {active && (
        <span
          aria-hidden="true"
          className="metro-halo absolute inset-0 rounded-full"
          style={{ background: colour }}
        />
      )}
      <span
        aria-hidden="true"
        className="relative block h-[15px] w-[15px] rounded-full border-[3px] transition-transform duration-150 group-hover:scale-110"
        style={{
          borderColor: colour,
          background: active ? colour : "rgb(var(--paper-100))",
          boxShadow: active
            ? `0 0 0 4px color-mix(in srgb, ${colour} 26%, transparent), 0 0 16px color-mix(in srgb, ${colour} 55%, transparent)`
            : undefined,
        }}
      />
    </>
  );
}

export function PipelineMetroMap({
  steps,
  summary,
}: {
  steps: Station[];
  summary: string;
}) {
  assertMetroLayout(steps);

  const ids = useMemo(() => steps.map((s) => s.id), [steps]);
  const active = useActiveStep(ids);

  const onSelect = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    // Let modified clicks open the deep link in a new tab or window.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    selectStep(id);
    revealStep(id);
  };

  const describe = (step: Station, index: number) =>
    `Step ${index + 1} of ${steps.length}: ${step.name}, ${step.stage}. ${step.shortDescription}.`;

  return (
    <figure className="max-w-6xl">
      <p className="sr-only">Pipeline order: {summary}</p>

      {/* lg and up: the metro diagram */}
      <div
        className="relative hidden w-full lg:block"
        style={{ aspectRatio: `${W} / ${H}` }}
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          {METRO_TRACKS.map((track) => (
            <path
              key={track.d}
              d={track.d}
              fill="none"
              stroke={LINE_COLOR[track.line]}
              strokeLinecap="round"
              strokeWidth={track.style === "transfer" ? 3 : 7}
              strokeDasharray={track.style === "branch" ? "1 11" : undefined}
              opacity={track.style === "transfer" ? 0.7 : 1}
            />
          ))}
          <path
            d={`M${METRO_DEPOT.x} ${METRO_DEPOT.y - 13} V${METRO_DEPOT.y + 13}`}
            stroke={LINE_COLOR.pre}
            strokeWidth={6}
            strokeLinecap="round"
          />
        </svg>

        <span
          aria-hidden="true"
          className="absolute -translate-x-1/2 pt-5 font-mono text-[11px] text-muted-foreground whitespace-nowrap"
          style={{ left: pct(METRO_DEPOT.x, W), top: pct(METRO_DEPOT.y, H) }}
        >
          raw FASTQ
        </span>

        <nav aria-label="Pipeline stages">
          <ol>
            {steps.map((step, index) => {
              const place = STATIONS[step.id];
              const colour = LINE_COLOR[lineFor(step.stage)];
              const isActive = step.id === active;
              return (
                <li
                  key={step.id}
                  className="absolute"
                  style={{ left: pct(place.x, W), top: pct(place.y, H) }}
                >
                  <a
                    href={`#${step.id}`}
                    onClick={(e) => onSelect(e, step.id)}
                    aria-current={isActive ? "step" : undefined}
                    className="group absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <StationMarker colour={colour} active={isActive} />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute whitespace-nowrap leading-tight transition-colors",
                        place.label === "above" && "bottom-full left-1/2 mb-1 -translate-x-1/2 text-center",
                        place.label === "below" && "top-full left-1/2 mt-1 -translate-x-1/2 text-center",
                        place.label === "right" && "left-full top-1/2 ml-1 -translate-y-1/2",
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground group-hover:text-foreground"
                      )}
                    >
                      <span className={cn("block text-[13px]", isActive ? "font-semibold" : "font-medium")}>
                        {place.short[0]}
                      </span>
                      {place.short[1] && (
                        <span className="block text-[11px] text-muted-foreground">
                          {place.short[1]}
                        </span>
                      )}
                    </span>
                    <span className="sr-only">{describe(step, index)}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      {/* Below lg: the strip map */}
      <nav aria-label="Pipeline stages" className="lg:hidden">
        <ol>
          {steps.map((step, index) => {
            const line = lineFor(step.stage);
            const colour = LINE_COLOR[line];
            const isActive = step.id === active;
            const isQc = line === "qc";
            const arriving = STATIONS[step.id].stripIn;
            const leaving = STATIONS[steps[index + 1]?.id]?.stripIn;
            return (
              <li key={step.id} className="relative">
                {index > 0 && arriving && <StripTrack line={arriving} half="top" />}
                {index < steps.length - 1 && leaving && <StripTrack line={leaving} half="bottom" />}
                {isQc && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[16px] top-[21px] h-[3px] w-[24px] rounded-full"
                    style={{ background: colour }}
                  />
                )}
                <a
                  href={`#${step.id}`}
                  onClick={(e) => onSelect(e, step.id)}
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    "group relative flex min-h-[3.25rem] items-start rounded-lg py-2.5 pr-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isQc ? "pl-[60px]" : "pl-[42px]"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-[8px] flex h-7 w-7 items-center justify-center",
                      isQc ? "left-[30px]" : "left-[3px]"
                    )}
                  >
                    <StationMarker colour={colour} active={isActive} />
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block text-sm leading-5",
                        isActive ? "font-semibold text-foreground" : "font-medium text-foreground/90"
                      )}
                    >
                      <span className="font-mono text-[11px] text-muted-foreground mr-1.5">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {step.name}
                    </span>
                    <span className="block text-xs leading-5 text-muted-foreground">
                      {step.shortDescription}
                    </span>
                  </span>
                  <span className="sr-only">{`, ${step.stage}`}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <ul
        aria-label="Line colours"
        className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"
      >
        {LINE_LEGEND.map(({ line, label }) => (
          <li key={line} className="flex items-center gap-2">
            <LegendSwatch line={line} />
            {label}
          </li>
        ))}
      </ul>

      <figcaption className="mt-3 text-xs text-muted-foreground leading-relaxed">
        <span className="hidden lg:inline">Data flows left to right.</span>
        <span className="lg:hidden">Data flows top to bottom.</span> Quality
        control is repeated at three points because each preceding
        transformation can degrade the reads.
      </figcaption>
    </figure>
  );
}

function StripTrack({ line, half }: { line: MetroLine; half: "top" | "bottom" }) {
  const colour = LINE_COLOR[line];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute left-[15px] w-[5px] rounded-full",
        half === "top" ? "top-0 h-[24px]" : "top-[20px] bottom-0"
      )}
      style={
        line === "set"
          ? { backgroundImage: `repeating-linear-gradient(to bottom, ${colour} 0 4px, transparent 4px 10px)` }
          : { background: colour }
      }
    />
  );
}

function LegendSwatch({ line }: { line: MetroLine }) {
  const colour = LINE_COLOR[line];
  return (
    <span
      aria-hidden="true"
      className="inline-block h-[5px] w-6 rounded-full"
      style={
        line === "set"
          ? { backgroundImage: `repeating-linear-gradient(to right, ${colour} 0 4px, transparent 4px 9px)` }
          : { background: colour }
      }
    />
  );
}
