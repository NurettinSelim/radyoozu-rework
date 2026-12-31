"use client";

import { SnowPile, type Ledge } from "./snow-pile";
import { useFestive } from "./use-festive";

const ALPHA_THRESHOLD = 128;
// Relative to the font size, so the drift scales with the responsive heading.
const DEPTH_EM = 0.095;
const SHOULDER_EM = 0.07;
const MIN_LEDGE_EM = 0.09;
// Narrow ledges carry a low mound instead of a spike.
const MAX_DEPTH_PER_WIDTH = 0.36;
// Contour steps steeper than this (rise over run) shed their snow.
const MAX_SLOPE = 1.6;

/** Reads the top contour of every letter in the heading around `canvas`. */
function traceLetters(canvas: HTMLCanvasElement, dpr: number) {
  const ledges: Ledge[] = [];
  const host = canvas.parentElement;
  const scratch = document.createElement("canvas");
  const ctx = scratch.getContext("2d", { willReadFrequently: true });
  if (!host || !ctx) return ledges;

  const style = getComputedStyle(host);
  const fontSize = parseFloat(style.fontSize);
  const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const shoulder = fontSize * SHOULDER_EM;
  // Letters are placed relative to the canvas, which moves with the heading,
  // so the entrance animation does not skew the measurements.
  const origin = canvas.getBoundingClientRect();
  const range = document.createRange();
  const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    for (let i = 0; i < node.data.length; i++) {
      if (!node.data[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      // Room for glyphs that overhang their advance width.
      const pad = 4;
      scratch.width = Math.ceil((box.width + pad * 2) * dpr);
      scratch.height = Math.ceil(box.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = font;
      ctx.fillText(
        node.data[i],
        pad,
        ctx.measureText(node.data[i]).fontBoundingBoxAscent,
      );

      const { width, height } = scratch;
      const { data } = ctx.getImageData(0, 0, width, height);
      const left = box.left - origin.left - pad;
      const top = box.top - origin.top;
      let ledge: Ledge | null = null;
      let previousRow = -1;
      for (let column = 0; column < width; column++) {
        let row = 0;
        while (
          row < height &&
          data[(row * width + column) * 4 + 3] < ALPHA_THRESHOLD
        ) {
          row++;
        }
        if (row === height) {
          ledge = null;
          continue;
        }
        if (!ledge || Math.abs(row - previousRow) > MAX_SLOPE * dpr) {
          ledge = { x: [], y: [], depth: [] };
          ledges.push(ledge);
        }
        ledge.x.push(left + column / dpr);
        ledge.y.push(top + row / dpr);
        previousRow = row;
      }
    }
  }

  return ledges.filter((ledge) => {
    const start = ledge.x[0];
    const end = ledge.x[ledge.x.length - 1];
    if (end - start < fontSize * MIN_LEDGE_EM) return false;
    const radius = Math.min(shoulder, (end - start) / 2);
    const maxDepth = Math.min(
      fontSize * DEPTH_EM,
      (end - start) * MAX_DEPTH_PER_WIDTH,
    );
    // Measured over a wide window; pixel steps would make the snow jagged.
    const reach = Math.max(3, Math.round((shoulder * dpr) / 1.5));
    for (let i = 0; i < ledge.x.length; i++) {
      const x = ledge.x[i];
      // Rounded shoulders at both ends, gentle lumps in between.
      const edge = Math.min(1, Math.min(x - start, end - x) / radius);
      const before = Math.max(0, i - reach);
      const after = Math.min(ledge.x.length - 1, i + reach);
      const slope =
        Math.abs(ledge.y[after] - ledge.y[before]) /
        (ledge.x[after] - ledge.x[before]);
      const lumps =
        0.86 + 0.1 * Math.sin(x * 0.25) + 0.04 * Math.sin(x * 0.6 + 1);
      ledge.depth.push(
        maxDepth *
          lumps *
          Math.sqrt(edge * (2 - edge)) *
          Math.max(0, 1 - slope / MAX_SLOPE),
      );
    }
    return true;
  });
}

/** Snow that slowly piles up on the parent heading's letters. Parent must be `relative`. */
export function TitleSnow() {
  return useFestive() ? (
    <SnowPile trace={traceLetters} className="-top-3 h-[calc(100%+0.75rem)]" />
  ) : null;
}
