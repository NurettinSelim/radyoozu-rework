"use client";

import { SnowPile, type Ledge } from "./snow-pile";
import { useFestive } from "./use-festive";

/** Corner radius of the home page cards (`rounded-[28px]`). */
const RADIUS = 28;
/** Room above the card's top edge; matches `-top-6`. */
const HEADROOM = 24;
const MAX_DEPTH = 17;
// Corners steeper than this (rise over run) shed their snow.
const MAX_SLOPE = 2;

/** Follows the card's top edge and rounded corners, with uneven drifts on it. */
function traceCard(canvas: HTMLCanvasElement, _dpr: number, seed: number) {
  const width = canvas.clientWidth;
  const ledge: Ledge = { x: [], y: [], depth: [] };
  for (let x = 1; x < width; x++) {
    // Horizontal distance into the corner; 0 along the straight edge.
    const inset = Math.max(0, RADIUS - Math.min(x, width - x));
    const rise = Math.sqrt(RADIUS * RADIUS - inset * inset);
    const hold = 1 - inset / rise / MAX_SLOPE;
    if (hold <= 0) continue;
    // Wavelengths that never line up, so the drifts do not visibly repeat.
    const drifts =
      0.66 +
      0.18 * Math.sin(x / 47 + seed) +
      0.11 * Math.sin(x / 21 + seed * 2.3) +
      0.05 * Math.sin(x / 8.5 + seed * 4.1);
    ledge.x.push(x);
    ledge.y.push(HEADROOM + RADIUS - rise);
    ledge.depth.push(MAX_DEPTH * drifts * hold);
  }
  return ledge.x.length ? [ledge] : [];
}

/** Snow piled on a home page card. Render next to the card in a `relative` wrapper. */
export function CardSnow({ seed }: { seed: number }) {
  return useFestive() ? (
    <SnowPile trace={traceCard} seed={seed} className="-top-6 h-14" />
  ) : null;
}
