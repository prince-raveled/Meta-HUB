"use client";

import { useEffect, useRef } from "react";
import type { ElementType, ReactNode } from "react";

/**
 * Scroll reveal, via IntersectionObserver + CSS transitions.
 *
 * The hidden start state is applied by JS at observe time (`.reveal-armed`),
 * never by the server. That ordering matters:
 *
 *  - Server HTML renders fully visible. If the bundle fails to load or JS is
 *    off, the page is a plain readable document rather than a blank one.
 *  - Nothing mutates <html> or <body> before hydration, so there is no
 *    server/client attribute mismatch to suppress.
 *  - Only elements *below the fold* get armed. Content the reader can already
 *    see is left alone — arming it in an effect would flash visible, hide, then
 *    re-animate, and animating already-seen content is wrong anyway.
 *
 * Everything reveals once. After a section has been scrolled past the page is
 * an ordinary static document: no loops, nothing re-triggering on the way back.
 */

/** Per-item delay when revealing a grid, list, or table body (ms). */
export const REVEAL_STAGGER = 60;

/** Arm only what sits below this fraction of the viewport height. */
const FOLD_RATIO = 0.9;

export function useRevealRef<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    // Already on screen: leave it visible and un-animated.
    if (el.getBoundingClientRect().top < window.innerHeight * FOLD_RATIO) return;

    el.classList.add("reveal-armed");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      // Fire slightly before the element is fully on screen so it has settled
      // by the time the reader's eye arrives.
      { rootMargin: "0px 0px -12% 0px", threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Milliseconds. Use `index * REVEAL_STAGGER` inside a mapped list. */
  delay?: number;
  as?: ElementType;
  id?: string;
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
  id,
}: RevealProps) {
  const ref = useRevealRef<HTMLDivElement>();

  return (
    <Tag
      ref={ref}
      id={id}
      className={className}
      style={delay ? ({ "--d": `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
