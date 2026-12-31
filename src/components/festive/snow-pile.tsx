"use client";

import { useEffect, useRef } from "react";

/** A stretch of a surface that holds snow, in canvas CSS px. */
export type Ledge = { x: number[]; y: number[]; depth: number[] };

export type SnowPileProps = {
  /** Finds the snow-bearing surfaces around `canvas`. Must be a stable reference. */
  trace: (canvas: HTMLCanvasElement, dpr: number, seed: number) => Ledge[];
  /** Varies the shape between piles that share a `trace`. */
  seed?: number;
  /** Positions and sizes the canvas over the surface. */
  className: string;
};

const GROW_MS = 12_000;
const REDRAW_MS = 50;
const MAX_DPR = 2;
// Reach slightly into the surface so no seam shows along its edge.
const OVERLAP = 1.25;

/** Snow that slowly grows on the surfaces found by `trace`, then stays put. */
export function SnowPile({ trace, seed = 0, className }: SnowPileProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const startedAt = performance.now();
    let ledges: Ledge[] = [];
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
        for (let i = x.length - 1; i >= 0; i--) {
          ctx.lineTo(x[i], y[i] + Math.min(OVERLAP, depth[i] * progress * 4));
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
      ledges = trace(canvas, dpr, seed);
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
  }, [trace, seed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute left-0 w-full ${className}`}
    />
  );
}
