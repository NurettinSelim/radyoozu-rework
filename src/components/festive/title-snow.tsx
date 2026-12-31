"use client";

import { useEffect, useRef } from "react";

import { useFestive } from "./use-festive";

/** A stretch of a letter's upper contour that can hold snow, in canvas CSS px. */
type Ledge = { x: number[]; y: number[]; depth: number[] };

const GROW_MS = 12_000;
const REDRAW_MS = 50;
const MAX_DPR = 2;
const ALPHA_THRESHOLD = 128;
// Relative to the font size, so the drift scales with the responsive heading.
const DEPTH_EM = 0.095;
const SHOULDER_EM = 0.07;
const MIN_LEDGE_EM = 0.09;
// Narrow ledges carry a low mound instead of a spike.
const MAX_DEPTH_PER_WIDTH = 0.36;
const OVERLAP_EM = 0.02;
// Contour steps steeper than this (rise over run) shed their snow.
const MAX_SLOPE = 1.6;

/** Reads the top contour of every letter in `host`, relative to `canvas`. */
function findLedges(host: HTMLElement, canvas: HTMLCanvasElement, dpr: number) {
  const ledges: Ledge[] = [];
  const scratch = document.createElement("canvas");
  const ctx = scratch.getContext("2d", { willReadFrequently: true });
  if (!ctx) return ledges;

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

function SnowOnLetters() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const startedAt = performance.now();
    let ledges: Ledge[] = [];
    let overlap = 0;
    let timer = 0;
    let disposed = false;

    const paint = () => {
      const progress = reducedMotion.matches
        ? 1
        : Math.min(1, (performance.now() - startedAt) / GROW_MS);
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      ctx.beginPath();
      for (const { x, y, depth } of ledges) {
        ctx.moveTo(x[0], y[0]);
        for (let i = 0; i < x.length; i++) {
          ctx.lineTo(x[i], y[i] - depth[i] * progress);
        }
        // Reach slightly into the letter so no seam shows along its edge.
        for (let i = x.length - 1; i >= 0; i--) {
          ctx.lineTo(x[i], y[i] + Math.min(overlap, depth[i] * progress * 4));
        }
        ctx.closePath();
      }
      ctx.fill();
      if (progress === 1) window.clearInterval(timer);
    };

    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#f8fafc";
      overlap = parseFloat(getComputedStyle(host).fontSize) * OVERLAP_EM;
      ledges = findLedges(host, canvas, dpr);
      paint();
    };

    // `paint` stops the timer once the snow is fully grown.
    const grow = () => {
      window.clearInterval(timer);
      timer = window.setInterval(paint, REDRAW_MS);
    };

    const observer = new ResizeObserver(layout);
    // Measuring before the web font is ready would trace the fallback font.
    document.fonts.ready.then(() => {
      if (disposed) return;
      observer.observe(canvas);
      grow();
    });
    reducedMotion.addEventListener("change", grow);

    return () => {
      disposed = true;
      window.clearInterval(timer);
      observer.disconnect();
      reducedMotion.removeEventListener("change", grow);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute -top-3 left-0 h-[calc(100%+0.75rem)] w-full"
    />
  );
}

/** Snow that slowly piles up on the parent heading's letters. Parent must be `relative`. */
export function TitleSnow() {
  return useFestive() ? <SnowOnLetters /> : null;
}
