"use client";

import { useSyncExternalStore } from "react";
import { toDateString } from "@/lib/tasks";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 30_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/**
 * Today's date in the browser's time zone, updated after midnight.
 * Null on the server, which doesn't know the visitor's time zone.
 */
export function useToday() {
  return useSyncExternalStore<string | null>(
    subscribe,
    () => toDateString(new Date()),
    () => null,
  );
}
