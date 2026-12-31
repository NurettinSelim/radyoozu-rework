"use client";

import { useEffect, useRef } from "react";

import { useFestive } from "./use-festive";

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  phaseSpeed: number;
  alpha: number;
};

const FLAKES_PER_PX2 = 1 / 10_000;
const MAX_FLAKES = 160;
const MAX_DPR = 2;
const MAX_FRAME_SECONDS = 0.05;

function createFlake(width: number, y: number): Flake {
  // Squared so most flakes are small; larger ones fall faster and read closer.
  const r = 1 + Math.random() ** 2 * 2;
  return {
    x: Math.random() * width,
    y,
    r,
    vy: 20 + r * 14 + Math.random() * 10,
    sway: 10 + Math.random() * 15,
    phase: Math.random() * Math.PI * 2,
    phaseSpeed: 0.6 + Math.random() * 0.8,
    alpha: 0.35 + (r - 1) * 0.25,
  };
}

function SnowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;

    const paint = () => {
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        ctx.globalAlpha = flake.alpha;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (time: number) => {
      const dt = Math.min((time - last) / 1000, MAX_FRAME_SECONDS);
      last = time;
      for (const flake of flakes) {
        flake.phase += flake.phaseSpeed * dt;
        flake.x += Math.sin(flake.phase) * flake.sway * dt;
        flake.y += flake.vy * dt;
        if (flake.y - flake.r > height) {
          flake.y = -flake.r;
          flake.x = Math.random() * width;
        }
      }
      paint();
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      // Assigning the backing size clears the canvas and resets context state.
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#fff";
      const target = Math.min(
        MAX_FLAKES,
        Math.round(width * height * FLAKES_PER_PX2),
      );
      while (flakes.length < target) {
        flakes.push(createFlake(width, Math.random() * height));
      }
      flakes.length = target;
      if (frame) paint();
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (reducedMotion.matches) {
        ctx.clearRect(0, 0, width, height);
        return;
      }
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    reducedMotion.addEventListener("change", sync);
    sync();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reducedMotion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 size-full"
    />
  );
}

/** Full-viewport snowfall over the public pages while the festive season lasts. */
export function Snowfall() {
  return useFestive() ? <SnowCanvas /> : null;
}
