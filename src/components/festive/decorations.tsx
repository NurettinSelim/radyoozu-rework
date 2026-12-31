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
