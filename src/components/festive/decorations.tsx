"use client";

import { useFestive } from "./use-festive";

/** String lights hanging below the sticky header. Styled by `.festive-garland`. */
export function Garland() {
  if (!useFestive()) return null;
  return (
    <div
      aria-hidden
      className="festive-garland pointer-events-none absolute inset-x-0 top-full h-5"
    >
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

/** Santa hat on the top-left corner of the 40px header logo. Parent must be `relative`. */
export function SantaHat() {
  if (!useFestive()) return null;
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 26"
      width={24}
      height={19.5}
      className="pointer-events-none absolute -left-2 -top-[9px] -rotate-[16deg]"
    >
      <path
        d="M28.5 19 C28 11 23 3.5 15.5 3 C9 2.6 4.5 7 4 12 L8.5 13.5 C9.5 11 11.5 10 13.5 11 C12.3 13.5 11.5 16 11 19 Z"
        fill="#d42a3c"
      />
      <path
        d="M13.5 11 C12.3 13.5 11.5 16 11 19 L15 19 C15 15.5 15.5 12.5 17 10 Z"
        fill="#000"
        fillOpacity={0.14}
      />
      <rect x={8.5} y={17.5} width={22.5} height={7.5} rx={3.75} fill="#fff" />
      <circle cx={5.5} cy={14} r={3.6} fill="#fff" />
    </svg>
  );
}

/** Snow drift on the top edge of the home hero player card. Parent must be `relative`. */
export function SnowCap() {
  if (!useFestive()) return null;
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 20"
      preserveAspectRatio="none"
      className="pointer-events-none absolute left-6 -top-[7px] h-5 w-[calc(100%-3rem)]"
    >
      <path
        d="M0 9 C10 2 40 1 70 3 C110 0 150 2 200 2 C250 0 300 1 340 3 C370 2 392 4 400 9 C400 13 392 14 386 12 C378 10 372 12 366 15 C360 19 350 18 346 13 C340 9 326 10 318 12 C306 15 300 11 290 11 C276 11 272 17 262 17 C252 17 250 11 240 11 C222 11 216 13 204 13 C190 13 188 19 178 19 C168 19 168 12 156 11 C140 10 132 13 120 13 C108 13 106 16 98 16 C90 16 88 11 78 11 C64 11 58 14 48 14 C38 14 36 18 28 18 C20 18 20 12 12 12 C6 12 0 13 0 9 Z"
        fill="#f8fafc"
      />
    </svg>
  );
}
