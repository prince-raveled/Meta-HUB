import { useCallback, useSyncExternalStore } from "react";

/*
 * The selected pipeline step lives in the address bar (`/workflow#fastp`), so
 * a stage can be linked to directly. Everything that shows the selection —
 * the subway map and the step explorer — reads it from here, so they never
 * disagree.
 *
 * Selecting a step replaces the hash rather than pushing it: the back button
 * keeps meaning "previous page", not "previous pipeline step". replaceState
 * fires no event, so selectStep() announces the change itself.
 */

const SELECT_EVENT = "metalearn:step-select";

/** Last hash that named a step, per step list — other hashes leave it alone. */
const lastStep = new Map<string, string>();

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener(SELECT_EVENT, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(SELECT_EVENT, onChange);
  };
}

const serverSnapshot = () => "";

export function selectStep(id: string) {
  window.history.replaceState(null, "", `#${id}`);
  window.dispatchEvent(new Event(SELECT_EVENT));
}

/**
 * The step named by the hash, or the last one that was, or the first step.
 * A hash that is not a step (an in-page heading link, say) changes nothing.
 */
export function useActiveStep(ids: readonly string[]): string | null {
  const key = ids.join("|");

  const snapshot = useCallback(() => {
    const hash = window.location.hash.slice(1);
    if (ids.includes(hash)) lastStep.set(key, hash);
    return lastStep.get(key) ?? "";
  }, [ids, key]);

  const id = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return id || ids[0] || null;
}
