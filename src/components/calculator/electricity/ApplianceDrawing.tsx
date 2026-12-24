import type { ReactNode } from "react";

const INK = "var(--ink)";
const PAPER = "var(--paper)";
const METAL = "#cfdcd3";
const WATER = "#5aa9c7";
const HOT = "#e2673f";
const GLASS = "#9fd0df";
const SUN = "var(--sun)";
const GREEN = "var(--chart-6)";

/** One drawing for each of HOME_APPLIANCES, on a square of 48. */
const DRAWINGS: Record<string, ReactNode> = {
  fridge: (
    <>
      <rect x="12" y="4" width="24" height="39" rx="4" fill={PAPER} />
      <path d="M12 18h24M17 10v4M17 23v8M16 43v2M32 43v2" />
      <path d="M12 18h24v21a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z" fill={METAL} />
      <path d="M17 24v8" />
    </>
  ),
  shower: (
    <>
      <path d="M8 5h11v9" fill="none" />
      <path d="M8 21c0-5 5-8 11-8s11 3 11 8Z" fill={PAPER} />
      <path d="M12 27v3M19 27v5M26 27v3M12 36v3M19 38v5M26 36v3" stroke={WATER} strokeWidth="3" />
      <path d="M38 6l-5 9h6l-4 9" stroke={HOT} strokeWidth="3" fill="none" />
    </>
  ),
  "air-conditioner": (
    <>
      <rect x="4" y="9" width="40" height="17" rx="4" fill={PAPER} />
      <path d="M9 20h30" />
      <circle cx="37" cy="14.5" r="1.2" fill={GREEN} stroke={GREEN} />
      <path
        d="M13 32c-3 3 3 5 0 8M24 32c-3 3 3 5 0 8M35 32c-3 3 3 5 0 8"
        stroke={WATER}
        strokeWidth="3"
        fill="none"
      />
    </>
  ),
  fan: (
    <>
      <circle cx="24" cy="19" r="15" fill={PAPER} />
      <path
        d="M24 19c-1-7 1-11 5-10s2 7-5 10c7-1 11 1 10 5s-7 2-10-5c1 7-1 11-5 10s-2-7 5-10c-7 1-11-1-10-5s7-2 10 5Z"
        fill={GLASS}
      />
      <path d="M24 34v8M15 44h18" />
    </>
  ),
  tv: (
    <>
      <rect x="4" y="9" width="40" height="26" rx="3" fill={INK} />
      <path d="M8 13h32v18H8Z" fill={GLASS} stroke="none" />
      <path d="M8 31l9-9 7 6 6-5 10 8Z" fill={GREEN} stroke="none" />
      <path d="M17 41h14M24 35v6" />
    </>
  ),
  lamp: (
    <>
      <path d="M24 5a13 13 0 0 1 7 24v5H17v-5a13 13 0 0 1 7-24Z" fill={SUN} />
      <path d="M18 34h12v5H18ZM21 43h6" fill={METAL} />
      <path d="M20 21l4 4 4-4M24 25v8" fill="none" />
    </>
  ),
  washer: (
    <>
      <rect x="8" y="4" width="32" height="40" rx="4" fill={PAPER} />
      <path d="M8 13h32M13 8.5h7" />
      <circle cx="34" cy="8.5" r="1.2" fill={HOT} stroke={HOT} />
      <circle cx="24" cy="28" r="10" fill={GLASS} />
      <path d="M15 29c3-3 6 3 9 0s6 3 9 0a9 9 0 0 1-18 0Z" fill={WATER} stroke="none" />
      <circle cx="24" cy="28" r="10" fill="none" />
    </>
  ),
  iron: (
    <>
      <path d="M5 35c1-12 9-17 19-17h13l4 17Z" fill={PAPER} />
      <path d="M4 35h38v5H4Z" fill={METAL} />
      <path d="M17 18c0-6 3-9 8-9h9c3 0 3 9 3 9" fill="none" strokeWidth="3.5" />
      <circle cx="28" cy="27" r="2.5" fill={HOT} />
    </>
  ),
  microwave: (
    <>
      <rect x="3" y="10" width="42" height="28" rx="4" fill={PAPER} />
      <rect x="8" y="15" width="23" height="18" rx="2" fill={GLASS} />
      <path d="M36 17h5M36 23h5M36 29h5" />
      <path d="M14 29h11M16 29c0-6 7-6 7 0" fill={HOT} />
    </>
  ),
  notebook: (
    <>
      <rect x="9" y="8" width="30" height="22" rx="3" fill={PAPER} />
      <path d="M13 12h22v14H13Z" fill={GLASS} stroke="none" />
      <path d="M4 35h40l-3 5H7Z" fill={METAL} />
    </>
  ),
  desktop: (
    <>
      <rect x="3" y="9" width="27" height="20" rx="3" fill={PAPER} />
      <path d="M7 13h19v12H7Z" fill={GLASS} stroke="none" />
      <path d="M16.5 29v7M10 38h13" />
      <rect x="34" y="6" width="11" height="34" rx="2.5" fill={METAL} />
      <path d="M37.5 12h4M37.5 17h4" />
    </>
  ),
  freezer: (
    <>
      <path d="M4 17h40v23a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z" fill={PAPER} />
      <rect x="4" y="9" width="40" height="8" rx="3" fill={METAL} />
      <path d="M20 13h8" />
      <path d="M24 23v14M18 26.5l12 7M30 26.5l-12 7" stroke={WATER} strokeWidth="3" fill="none" />
    </>
  ),
  oven: (
    <>
      <rect x="4" y="8" width="40" height="32" rx="4" fill={PAPER} />
      <path d="M4 17h40" />
      <circle cx="11" cy="12.5" r="1.2" fill={INK} />
      <circle cx="17" cy="12.5" r="1.2" fill={INK} />
      <rect x="10" y="22" width="28" height="13" rx="2" fill={HOT} />
      <path d="M14 28.5h20" stroke={SUN} strokeWidth="3" />
    </>
  ),
  dryer: (
    <>
      <rect x="8" y="4" width="32" height="40" rx="4" fill={METAL} />
      <path d="M8 13h32M28 8.5h7" />
      <circle cx="24" cy="28" r="10" fill={PAPER} />
      <path d="M20 23c-2 3 2 6 0 10M27 23c-2 3 2 6 0 10" stroke={HOT} strokeWidth="3" fill="none" />
    </>
  ),
  router: (
    <>
      <rect x="5" y="28" width="38" height="13" rx="4" fill={PAPER} />
      <path d="M12 28V17M36 28V17" />
      <circle cx="13" cy="34.5" r="1.2" fill={GREEN} stroke={GREEN} />
      <circle cx="20" cy="34.5" r="1.2" fill={GREEN} stroke={GREEN} />
      <path
        d="M18 20c3-4 9-4 12 0M14 14c5-7 15-7 20 0"
        stroke={WATER}
        strokeWidth="3"
        fill="none"
      />
    </>
  ),
  "coffee-maker": (
    <>
      <path d="M9 5h27v9H20v22h16v7H9Z" fill={METAL} />
      <path d="M22 20h13v9a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5Z" fill={PAPER} />
      <path d="M22.5 26h12v3a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z" fill="#6b4226" stroke="none" />
      <path d="M35 22h3c3 0 3 7 0 7h-3" fill="none" />
    </>
  ),
  vacuum: (
    <>
      <path d="M8 6h6l10 30" fill="none" strokeWidth="3.5" />
      <path d="M20 40l3-6h7v6Z" fill={INK} />
      <path d="M28 40c0-11 5-15 10-15s7 5 7 15Z" fill={HOT} />
      <circle cx="37" cy="37" r="5" fill={PAPER} />
    </>
  ),
  "hair-dryer": (
    <>
      <path d="M6 10h24a9 9 0 0 1 0 18H6Z" fill={PAPER} />
      <circle cx="30" cy="19" r="4.5" fill={METAL} />
      <path d="M24 28l3 14h7l-2-14" fill={HOT} />
      <path d="M6 10v18" strokeWidth="4" />
    </>
  ),
};

/** Beside the appliance's name, so it says nothing to a screen reader. */
export function ApplianceDrawing({ id }: { id: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className="appliance-drawing"
      stroke={INK}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {DRAWINGS[id] ?? (
        <>
          <rect x="7" y="14" width="34" height="24" rx="5" fill={PAPER} />
          <path d="M26 18l-6 9h8l-6 8" stroke={HOT} strokeWidth="3" fill="none" />
        </>
      )}
    </svg>
  );
}
