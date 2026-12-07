/**
 * Shared by the pre-paint script in app/layout.tsx (a server component) and
 * ThemeToggle (a client component). Kept out of the client module because a
 * server component importing from a "use client" file gets a client reference,
 * not the value.
 */
export const THEME_STORAGE_KEY = "metalearn-theme";

export type Theme = "dark" | "light";

/** Matches --paper-100 in each theme, for the browser UI colour. */
export const THEME_COLOR: Record<Theme, string> = {
  dark: "#05080f",
  light: "#f7f9fc",
};
