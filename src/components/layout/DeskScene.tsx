const COIN_STACKS = [
  { x: 700, coins: 4 },
  { x: 758, coins: 8 },
];

/**
 * What the calculators are about, standing on the edge of the footer: a box to move, a car, a home,
 * a pet, a salary, savings, the light. A phone shows only the three in the middle.
 */
export function DeskScene() {
  return (
    <svg
      className="desk-scene"
      viewBox="0 0 1200 170"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <g className="desk-thing desk-thing-far">
        <rect x="30" y="84" width="124" height="90" rx="7" fill="#d5ad74" />
        <path d="M32 86 14 60q-2-4 3-4h62l13 30z" fill="#ecd0a0" />
        <path d="m152 86 18-26q2-4-3-4h-62L92 86z" fill="#e2c08c" />
        <path d="M83 84h18v36l-4.5-4-4.5 4-4.5-4-4.5 4z" fill="var(--cream)" />
        <path d="M112 146h26M112 156h16" stroke="#a27a42" strokeWidth="5" strokeLinecap="round" />
      </g>

      <g className="desk-thing desk-thing-wide">
        <path
          d="M196 150v-22q0-14 14-17l24-5q16-28 42-28h22q22 0 38 28l14 3q14 3 14 18v23q0 8-8 8H204q-8 0-8-8z"
          fill="var(--chart-2)"
        />
        <path d="M249 105q10-15 26-15h3v15zM288 90h9q14 0 24 15h-33z" fill="var(--lcd)" />
        <path d="M356 122h8v11h-8q-5 0-5-5.5t5-5.5z" fill="var(--sun)" />
        <circle cx="234" cy="154" r="17" fill="var(--ink)" />
        <circle cx="322" cy="154" r="17" fill="var(--ink)" />
        <circle cx="234" cy="154" r="7" fill="var(--cream)" />
        <circle cx="322" cy="154" r="7" fill="var(--cream)" />
      </g>

      <g className="desk-thing">
        <rect x="488" y="46" width="16" height="34" rx="3" fill="#b4492a" />
        <rect x="410" y="88" width="102" height="86" rx="5" fill="var(--paper)" />
        <path d="M396 92 454 41q7-6 14 0l58 51q7 9-5 9H401q-12 0-5-9z" fill="var(--machine)" />
        <rect x="424" y="114" width="28" height="26" rx="5" fill="var(--sun)" />
        <path d="M438 114v26M424 127h28" stroke="var(--paper)" strokeWidth="4" />
        <path d="M468 174v-44q0-14 14-14t14 14v44z" fill="var(--chart-3)" />
        <circle cx="489" cy="148" r="3" fill="var(--sun)" />
      </g>

      <g className="desk-thing">
        <path
          className="desk-tail"
          d="M636 164q36 2 34-34-1-16 9-22"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path d="M570 174q-7-56 26-78h26q34 22 26 78z" fill="var(--ink)" />
        <path
          d="M582 74 579 38q0-6 5-3l20 14h11l20-14q5-3 5 3l-3 36q-3 28-28 28t-27-28z"
          fill="var(--ink)"
        />
        <ellipse cx="598" cy="74" rx="5" ry="6" fill="var(--sun)" />
        <ellipse cx="621" cy="74" rx="5" ry="6" fill="var(--sun)" />
        <path d="M605.5 84h8l-4 5z" fill="#f0a18c" />
        <path
          d="M592 103q17 8 35 0"
          stroke="var(--chart-2)"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="610" cy="113" r="5" fill="var(--sun)" />
        <path d="M597 174v-20M622 174v-20" stroke="#2f4a3b" strokeWidth="4" strokeLinecap="round" />
      </g>

      <g className="desk-thing">
        {COIN_STACKS.flatMap(({ x, coins }) =>
          Array.from({ length: coins }, (_, i) => (
            <g
              key={`${x}-${i}`}
              transform={`translate(${x + (i % 2 === 0 ? 0 : 4)} ${156 - i * 14})`}
            >
              <rect width="50" height="15" rx="6" fill="var(--sun-edge)" />
              <rect width="50" height="10" rx="5" fill="var(--sun)" />
            </g>
          )),
        )}
      </g>

      <g className="desk-thing desk-thing-wide">
        <rect x="898" y="52" width="32" height="32" rx="16" fill="var(--sun)" />
        <rect x="908" y="60" width="12" height="16" rx="4" fill="var(--sun-edge)" />
        <path
          d="M858 108q-17-1-15-13 3-9 11-4"
          stroke="#e58c76"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M876 140h20v34h-20zM936 140h20v34h-20z" fill="#e58c76" />
        <ellipse cx="914" cy="116" rx="61" ry="42" fill="#f6b09c" />
        <path d="M936 82q3-18 23-17 4 16-8 27z" fill="#e58c76" />
        <rect x="960" y="101" width="25" height="31" rx="11" fill="#e58c76" />
        <path
          d="M969 112v8M977 112v8"
          stroke="var(--red-ink)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="948" cy="104" r="5" fill="var(--ink)" />
        <rect x="894" y="78" width="40" height="7" rx="3.5" fill="var(--ink)" />
      </g>

      <g className="desk-thing desk-thing-far">
        <path d="m1030 92-22 82h104z" fill="var(--sun)" opacity="0.32" />
        <path
          d="M1096 166 1078 104l-34-24"
          fill="none"
          stroke="var(--machine-edge)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="1078" cy="104" r="8" fill="var(--sun)" />
        <path d="M1010 88q-3-38 32-42 20 6 24 24l-46 26q-9 3-10-8z" fill="var(--machine)" />
        <rect x="1070" y="160" width="46" height="14" rx="6" fill="var(--machine-edge)" />
      </g>

      <g className="desk-thing desk-thing-far">
        <path d="m1140 120-8-62 6-13 10 11 6 64z" fill="var(--chart-2)" />
        <path d="m1132 58 6-13 10 11z" fill="var(--cream)" />
        <path d="m1160 120 7-50 9-10 5 13-8 47z" fill="var(--chart-3)" />
        <path d="m1167 70 9-10 5 13z" fill="var(--cream)" />
        <path
          d="M1128 128h-6q-13 0-13 14t13 14h6"
          fill="none"
          stroke="var(--mint-edge)"
          strokeWidth="8"
        />
        <path d="M1126 110h62v52q0 12-12 12h-38q-12 0-12-12z" fill="var(--mint)" />
      </g>
    </svg>
  );
}
