"use client";

import { useSyncExternalStore } from "react";

import { localToday, utcToday } from "./dates";

function subscribe(onChange: () => void): () => void {
  // Re-check every minute and when the tab regains focus, so a page left
  // open overnight rolls over to the new day.
  const interval = window.setInterval(onChange, 60_000);
  document.addEventListener("visibilitychange", onChange);

  return () => {
    window.clearInterval(interval);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/**
 * The viewer's local calendar date as "YYYY-MM-DD". The server render uses
 * the UTC date; React swaps in the local date right after hydration.
 */
export function useToday(): string {
  return useSyncExternalStore(subscribe, () => localToday(), () => utcToday());
}
