"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { THEME_COLOR, THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function syncThemeColor(theme: Theme) {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLOR[theme]);
}

/**
 * Dark lab is the default; the light porcelain theme is opt-in and remembered.
 *
 * The button is a comb jelly of the genus Euplokamis, its comb rows lit by
 * its own bioluminescence (photo: Widder, NOAA, public domain). Like the
 * animal, it glows in the dark theme, with a slow cyan pulse, and goes dim in
 * the light one; hovering there brings its colour back, a hint of what the
 * click does. The look is driven by CSS from `<html data-theme>`
 * (.organism-toggle in globals.css), so the server render, the pre-paint
 * script and the hydrated button always agree. The label waits for mount for
 * the same reason.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const t = currentTheme();
    setTheme(t);
    syncThemeColor(t);
  }, []);

  const toggle = () => {
    const next: Theme = currentTheme() === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    syncThemeColor(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* storage unavailable (private mode): the choice lasts for this page */
    }
    setTheme(next);
  };

  const label =
    theme === null
      ? "Switch colour theme"
      : `Switch to ${theme === "light" ? "dark" : "light"} theme`;

  return (
    <span className={cn("organism-toggle relative inline-flex shrink-0", className)}>
      <span aria-hidden="true" className="organism-toggle__glow" />
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        title={`${label} — the comb jelly glows only in the dark`}
        className={cn(
          "relative h-10 w-10 overflow-hidden rounded-full border border-border-strong",
          "transition-transform duration-200 hover:scale-105 active:scale-95",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        )}
      >
        <Image
          src="/images/euplokamis.webp"
          alt=""
          width={40}
          height={40}
          unoptimized
          priority
          draggable={false}
          className="organism-toggle__img h-full w-full object-cover"
        />
      </button>
    </span>
  );
}
