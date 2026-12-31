"use client";

import { useSyncExternalStore } from "react";

/** The festive season ends on 4 Jan 2027 at 00:00 Europe/Istanbul (UTC+3). */
const FESTIVE_END_MS = Date.parse("2027-01-04T00:00:00+03:00");

function subscribe(onChange: () => void) {
  let timeoutId = 0;
  const arm = () => {
    const remaining = FESTIVE_END_MS - Date.now();
    // Timers run on a monotonic clock, so re-check the wall clock and re-arm
    // if this fired early; otherwise an open tab would stay festive forever.
    if (remaining > 0) timeoutId = window.setTimeout(arm, remaining);
    else onChange();
  };
  if (Date.now() < FESTIVE_END_MS) arm();
  return () => window.clearTimeout(timeoutId);
}

function getSnapshot() {
  return Date.now() < FESTIVE_END_MS;
}

// The server render (and the static HTML) never contains festive markup; the
// client decides after hydration. This keeps the locale pages statically
// prerenderable and lets the season end without a redeploy.
function getServerSnapshot() {
  return false;
}

/** `true` on the client until the festive season ends; flips live at the end. */
export function useFestive(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
