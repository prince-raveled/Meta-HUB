"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { heroRun, heroRunCounts } from "@/data/heroRun";

/*
 * A sequencing run, animated: reads stream in from the left; at the fastp
 * gate their adapter tails are clipped and the low-quality ones fade out; at
 * the host gate the human reads turn grey and fall away; the survivors are
 * profiled into taxa bars. The counters under the canvas tick down as reads
 * are removed.
 *
 * Plain canvas 2D and no library. The loop only runs while the canvas is on
 * screen, the tab is visible and the visitor has not paused it; with
 * prefers-reduced-motion it draws the finished state once and stops.
 */

const FLOW = 0;
const DROP = 1;
const FALL = 2;
const BIN = 3;
const DONE = 9;

interface Read {
  x: number;
  y: number;
  born: number;
  len: number;
  tail: number;
  low: boolean;
  host: boolean;
  taxon: number;
  speed: number;
  state: number;
  alpha: number;
  vy: number;
  phase: number;
  lane: number;
  pastFastp: boolean;
  pastHost: boolean;
  /** In the bin phase: lined up with its bar's row yet. */
  sorted: boolean;
}

interface Snip {
  x: number;
  y: number;
  len: number;
  life: number;
}

interface Palette {
  read: string;
  fastp: string;
  host: string;
  guide: string;
  label: string;
  taxa: string[];
  mono: string;
  sans: string;
}

const { raw: RAW, afterFastp: AFTER_FASTP, afterHost: AFTER_HOST } = heroRunCounts;
const TAXA = heroRun.taxa;
const HOLD_SECONDS = 2.6;
const number = new Intl.NumberFormat("en-US");

function readPalette(el: HTMLElement): Palette {
  const style = getComputedStyle(el);
  const v = (name: string) => style.getPropertyValue(name).trim();
  const rgb = (name: string) => `rgb(${v(name)})`;
  return {
    read: v("--line-qc"),
    fastp: v("--line-pre"),
    host: rgb("--ink-300"),
    guide: rgb("--paper-300"),
    label: rgb("--ink-500"),
    taxa: [
      v("--line-qc"),
      v("--line-pre"),
      v("--line-pro"),
      v("--line-int"),
      v("--viz-violet"),
      rgb("--ink-400"),
    ],
    mono: v("--font-geist-mono") || "ui-monospace, monospace",
    sans: v("--font-geist-sans") || "system-ui, sans-serif",
  };
}

function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function pickTaxon() {
  const r = Math.random();
  let acc = 0;
  for (let i = 0; i < TAXA.length; i++) {
    acc += TAXA[i].share;
    if (r < acc) return i;
  }
  return TAXA.length - 1;
}

type Counts = (afterFastp: number, afterHost: number) => void;

function createReadFlow(canvas: HTMLCanvasElement, onCounts: Counts) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let palette = readPalette(canvas);
  let width = 0;
  let height = 0;
  let reads: Read[] = [];
  let snips: Snip[] = [];
  let bars: number[] = [];
  let survivors = 1;
  let clock = 0;
  let cycleTime = 0;
  let hold = 0;
  let finished = false;

  let fastpTarget: number = RAW;
  let fastpShown: number = RAW;
  let hostShown: number = RAW;
  let hostCut = 0;
  let fastpStep = 0;
  let hostStep = 0;
  let lowLeft = 0;
  let hostLeft = 0;

  let raf = 0;
  let last = 0;
  let running = false;

  function size() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function geometry() {
    const binsX = width * 0.62;
    return {
      fastpX: width * 0.22,
      hostX: width * 0.44,
      flyX: width * 0.56,
      binsX,
      top: height * 0.15,
      rowH: (height * 0.78) / TAXA.length,
      barW: width - binsX - 8,
    };
  }

  /** Bars are scaled so the largest expected share fills about 80%. */
  function barLength(i: number, g: ReturnType<typeof geometry>) {
    return Math.min(g.barW, (bars[i] / (survivors * 0.34)) * g.barW);
  }

  function newCycle() {
    const n = width < 420 ? 96 : width < 640 ? 120 : 150;
    reads = [];
    snips = [];
    bars = TAXA.map(() => 0);
    const order = shuffle([...Array(n).keys()]);
    const lowCount = Math.round(n * heroRun.fastpLoss);
    const kept = order.slice(lowCount);
    const hostCount = Math.max(1, Math.round(kept.length * heroRun.hostFraction));
    const low = new Set(order.slice(0, lowCount));
    const host = new Set(kept.slice(0, hostCount));
    survivors = kept.length - hostCount;

    for (let i = 0; i < n; i++) {
      reads.push({
        x: -24,
        y: 0,
        born: i * (4.6 / n) + Math.random() * 0.03,
        len: 9 + Math.random() * 10,
        tail: Math.random() < 0.32 ? 4 + Math.random() * 3 : 0,
        low: low.has(i),
        host: host.has(i),
        taxon: pickTaxon(),
        speed: 0.19 + Math.random() * 0.05,
        state: FLOW,
        alpha: 1,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
        lane: Math.random(),
        pastFastp: false,
        pastHost: false,
        sorted: false,
      });
    }

    fastpTarget = RAW;
    hostCut = 0;
    fastpStep = lowCount ? (RAW - AFTER_FASTP) / lowCount : 0;
    hostStep = (AFTER_FASTP - AFTER_HOST) / hostCount;
    lowLeft = lowCount;
    hostLeft = hostCount;
    cycleTime = 0;
    hold = 0;
    finished = false;
  }

  function step(dt: number) {
    clock += dt;
    cycleTime += dt;
    const g = geometry();
    let alive = 0;

    for (const r of reads) {
      if (r.state === DONE) continue;
      alive++;
      if (cycleTime < r.born) continue;

      if (r.state === FLOW) {
        r.x += r.speed * width * dt;
        const wobble = r.low ? 3.2 : 1.6;
        r.y = height * (0.22 + r.lane * 0.6) + Math.sin(clock * 1.4 + r.phase) * wobble;

        if (!r.pastFastp && r.x + r.len >= g.fastpX) {
          r.pastFastp = true;
          if (r.tail) {
            snips.push({ x: r.x + r.len + 2, y: r.y, len: r.tail, life: 0.7 });
            r.tail = 0;
          }
          if (r.low) {
            r.state = DROP;
            r.vy = 6;
            fastpTarget -= fastpStep;
            if (--lowLeft === 0) fastpTarget = AFTER_FASTP;
          }
        }
        if (r.state === FLOW && !r.pastHost && r.x >= g.hostX) {
          r.pastHost = true;
          if (r.host) {
            r.state = FALL;
            r.vy = -16;
            hostCut += hostStep;
            if (--hostLeft === 0) hostCut = AFTER_FASTP - AFTER_HOST;
          }
        }
        if (r.state === FLOW && r.x >= g.flyX) r.state = BIN;
      } else if (r.state === DROP) {
        r.x += r.speed * width * dt * 0.35;
        r.vy += 26 * dt;
        r.y += r.vy * dt;
        r.alpha -= dt * 1.2;
        if (r.alpha <= 0) r.state = DONE;
      } else if (r.state === FALL) {
        r.x += r.speed * width * dt * 0.3;
        r.vy += 240 * dt;
        r.y += r.vy * dt;
        r.alpha -= dt * 0.8;
        if (r.alpha <= 0 || r.y > height + 12) r.state = DONE;
      } else if (r.state === BIN) {
        // Sort into the bar's row in the gap before the bars, then slide in
        // along the bar line, so reads never cross the taxon names.
        const rowY = g.top + r.taxon * g.rowH + 18.5;
        const k = Math.min(1, dt * 6);
        if (!r.sorted) {
          const sx = g.binsX - 7;
          r.x += (sx - r.x) * k;
          r.y += (rowY - r.y) * k;
          if (Math.abs(sx - r.x) < 2 && Math.abs(rowY - r.y) < 1.5) r.sorted = true;
        } else {
          const tx = g.binsX + barLength(r.taxon, g);
          r.y = rowY;
          r.x += (tx - r.x) * k;
          if (Math.abs(tx - r.x) < 1.5) {
            bars[r.taxon]++;
            r.state = DONE;
          }
        }
      }
    }

    for (const s of snips) {
      s.x += 16 * dt;
      s.y -= 24 * dt;
      s.life -= dt;
    }
    snips = snips.filter((s) => s.life > 0);

    const k = Math.min(1, dt * 7);
    fastpShown += (fastpTarget - fastpShown) * k;
    hostShown += (fastpTarget - hostCut - hostShown) * k;

    if (alive === 0) {
      hold += dt;
      if (hold > HOLD_SECONDS) newCycle();
    }
  }

  function gate(x: number, colour: string, label: string) {
    const c = ctx!;
    c.fillStyle = colour;
    c.globalAlpha = 0.14;
    c.fillRect(x - 4, height * 0.12, 8, height * 0.8);
    c.globalAlpha = 1;
    c.fillRect(x - 0.75, height * 0.12, 1.5, height * 0.8);
    c.font = `11px ${palette.mono}`;
    c.textAlign = "center";
    c.fillText(label, x, height * 0.12 - 6);
    c.textAlign = "left";
  }

  function draw() {
    const c = ctx!;
    const g = geometry();
    c.globalAlpha = 1;
    c.clearRect(0, 0, width, height);

    c.strokeStyle = palette.guide;
    c.lineWidth = 1;
    c.setLineDash([2, 5]);
    for (const f of [0.22, 0.52, 0.82]) {
      c.beginPath();
      c.moveTo(0, height * f);
      c.lineTo(g.flyX, height * f);
      c.stroke();
    }
    c.setLineDash([]);

    gate(g.fastpX, palette.fastp, "fastp");
    gate(g.hostX, palette.host, "host removal");

    c.fillStyle = palette.label;
    c.font = `11px ${palette.mono}`;
    c.fillText("raw reads →", 6, height - 6);

    c.lineCap = "round";
    c.lineWidth = 2.2;
    for (const r of reads) {
      if (r.state === DONE || cycleTime < r.born) continue;
      const colour =
        r.state === FALL ? palette.host : r.state === BIN ? palette.taxa[r.taxon] : palette.read;
      c.globalAlpha = Math.max(0, r.alpha) * (r.low ? 0.5 : 1);
      c.strokeStyle = colour;
      const len = r.state === BIN ? Math.max(3, r.len * 0.45) : r.len;
      c.beginPath();
      c.moveTo(r.x, r.y);
      c.lineTo(r.x + len, r.y);
      c.stroke();
      if (r.tail && r.state === FLOW) {
        c.strokeStyle = palette.fastp;
        c.beginPath();
        c.moveTo(r.x + len + 2, r.y);
        c.lineTo(r.x + len + 2 + r.tail, r.y);
        c.stroke();
      }
    }

    c.strokeStyle = palette.fastp;
    for (const s of snips) {
      c.globalAlpha = Math.max(0, s.life / 0.7);
      c.beginPath();
      c.moveTo(s.x, s.y);
      c.lineTo(s.x + s.len, s.y - s.len * 0.6);
      c.stroke();
    }

    // Fade the bars out in the last half-second of the hold.
    const fade = hold > HOLD_SECONDS - 0.5 ? Math.max(0, (HOLD_SECONDS - hold) / 0.5) : 1;
    c.globalAlpha = 1;
    c.fillStyle = palette.label;
    c.font = `11px ${palette.mono}`;
    c.fillText("taxa", g.binsX, height * 0.12 - 6);
    c.font = `500 12px ${palette.sans}`;
    for (let i = 0; i < TAXA.length; i++) {
      const y = g.top + i * g.rowH;
      c.globalAlpha = 1;
      c.fillStyle = palette.label;
      c.fillText(TAXA[i].name, g.binsX, y + 11);
      c.fillStyle = palette.guide;
      c.fillRect(g.binsX, y + 16, g.barW, 5);
      c.globalAlpha = finished ? 1 : fade;
      c.fillStyle = palette.taxa[i];
      c.fillRect(g.binsX, y + 16, barLength(i, g), 5);
    }
    c.globalAlpha = 1;
  }

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    draw();
    onCounts(fastpShown, hostShown);
    raf = requestAnimationFrame(frame);
  }

  size();
  newCycle();
  draw();
  onCounts(fastpShown, hostShown);

  return {
    play() {
      if (running) return;
      if (finished) newCycle();
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    pause() {
      running = false;
      cancelAnimationFrame(raf);
    },
    /** The completed run, drawn once: for reduced motion. */
    finish() {
      bars = TAXA.map((t) => Math.round(survivors * t.share));
      reads = [];
      snips = [];
      hold = 0;
      fastpTarget = fastpShown = AFTER_FASTP;
      hostCut = AFTER_FASTP - AFTER_HOST;
      hostShown = AFTER_HOST;
      finished = true;
      draw();
      onCounts(fastpShown, hostShown);
    },
    resize() {
      const before = width;
      size();
      if (width !== before && !finished && running) newCycle();
      draw();
    },
    repaint() {
      palette = readPalette(canvas);
      draw();
    },
  };
}

export function ReadFlowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fastpRef = useRef<HTMLSpanElement>(null);
  const hostRef = useRef<HTMLSpanElement>(null);
  const fastpDeltaRef = useRef<HTMLSpanElement>(null);
  const hostDeltaRef = useRef<HTMLSpanElement>(null);
  const engineRef = useRef<ReturnType<typeof createReadFlow>>(null);
  const pausedRef = useRef(false);
  const visibleRef = useRef(true);
  const [paused, setPaused] = useState(false);

  /** Run only when wanted, on screen, and in a visible tab. */
  const sync = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (!pausedRef.current && visibleRef.current && !document.hidden) engine.play();
    else engine.pause();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const shown = { fastp: "", host: "" };
    const onCounts: Counts = (afterFastp, afterHost) => {
      const fastp = number.format(Math.round(afterFastp));
      const host = number.format(Math.round(afterHost));
      if (fastp !== shown.fastp && fastpRef.current && fastpDeltaRef.current) {
        shown.fastp = fastp;
        fastpRef.current.textContent = fastp;
        fastpDeltaRef.current.textContent = `${(((RAW - afterFastp) / RAW) * 100).toFixed(2)}% removed`;
      }
      if (host !== shown.host && hostRef.current && hostDeltaRef.current) {
        shown.host = host;
        hostRef.current.textContent = host;
        hostDeltaRef.current.textContent = `${(((afterFastp - afterHost) / afterFastp) * 100).toFixed(2)}% removed`;
      }
    };

    const engine = createReadFlow(canvas, onCounts);
    if (!engine) return;
    engineRef.current = engine;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stopForReducedMotion = () => {
      pausedRef.current = true;
      setPaused(true);
      engine.pause();
      engine.finish();
    };
    if (reduce.matches) stopForReducedMotion();
    const onReduceChange = (e: MediaQueryListEvent) => {
      if (e.matches) stopForReducedMotion();
    };
    reduce.addEventListener("change", onReduceChange);

    const resize = new ResizeObserver(() => engine.resize());
    resize.observe(canvas);

    const onScreen = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
      sync();
    });
    onScreen.observe(canvas);

    document.addEventListener("visibilitychange", sync);

    const theme = new MutationObserver(() => engine.repaint());
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    sync();

    return () => {
      engine.pause();
      reduce.removeEventListener("change", onReduceChange);
      resize.disconnect();
      onScreen.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", sync);
      engineRef.current = null;
    };
  }, [sync]);

  const togglePlay = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    sync();
  };

  const rawText = number.format(RAW);
  const hostPercent = (heroRun.hostFraction * 100).toFixed(2);

  return (
    <figure className="relative rounded-2xl border border-border-strong bg-surface/80 p-3 sm:p-4 shadow-lift">
      <div className="flex items-center justify-between gap-3 mb-2">
        <p className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <span
            className="h-1.5 w-1.5 rounded-full bg-verdigris-600 motion-safe:animate-pulse"
            aria-hidden="true"
          />
          Read flow · {(RAW / 1_000_000).toFixed(0)} M read pairs
        </p>
        <button
          type="button"
          onClick={togglePlay}
          aria-label={paused ? "Play animation" : "Pause animation"}
          title={paused ? "Play animation" : "Pause animation"}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-strong text-muted-foreground hover:text-foreground hover:bg-surface-strong transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>
      </div>

      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Animation of reads moving through the pipeline: adapter tails are clipped and low-quality reads drop out at fastp, human reads turn grey and fall away at host removal, and the remaining reads fill taxa bars."
        className="block h-[220px] w-full sm:h-[260px] lg:h-[290px]"
      />

      <dl
        className="mt-3 grid grid-cols-3 gap-2 border-t border-border pt-3"
        aria-hidden="true"
      >
        <div className="min-w-0">
          <dt className="text-[11px] text-muted-foreground">Raw read pairs</dt>
          <dd className="font-mono text-sm sm:text-base tabular-nums text-foreground truncate">
            {rawText}
          </dd>
          <dd className="font-mono text-[11px] text-muted-foreground">input</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] text-muted-foreground">After fastp</dt>
          <dd className="font-mono text-sm sm:text-base tabular-nums text-foreground truncate">
            <span ref={fastpRef}>{rawText}</span>
          </dd>
          <dd className="font-mono text-[11px] tabular-nums text-[color:var(--line-pre)]">
            <span ref={fastpDeltaRef}>0.00% removed</span>
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] text-muted-foreground">After host removal</dt>
          <dd className="font-mono text-sm sm:text-base tabular-nums text-foreground truncate">
            <span ref={hostRef}>{rawText}</span>
          </dd>
          <dd className="font-mono text-[11px] tabular-nums text-muted-foreground">
            <span ref={hostDeltaRef}>0.00% removed</span>
          </dd>
        </div>
      </dl>

      <p className="sr-only">
        Illustrative run: {rawText} read pairs in;{" "}
        {number.format(AFTER_FASTP)} after fastp trimming and filtering;{" "}
        {number.format(AFTER_HOST)} after removing the {hostPercent}% of reads
        that align to the human genome; the remainder are profiled into taxa.
      </p>

      <figcaption className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
        Illustrative run. The {hostPercent}% host share was observed in{" "}
        <span className="font-mono">{heroRun.hostSourceRun}</span>; the fastp
        loss and the taxa are examples.
      </figcaption>
    </figure>
  );
}
