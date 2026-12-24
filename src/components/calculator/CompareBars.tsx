import type { CSSProperties } from "react";
import { formatBRL } from "@/lib/format";

interface Bar {
  label: string;
  /** What the amount includes, when the label alone could be misread. */
  note?: string;
  value: number;
  /** The one the result points at. */
  isMain?: boolean;
}

/**
 * Amounts of the result side by side, each as long as its share of the largest. Nothing to compare,
 * nothing drawn: with every amount at zero the tape already says it.
 */
export function CompareBars({ title, bars }: { title: string; bars: Bar[] }) {
  const largest = Math.max(...bars.map(({ value }) => value));
  if (largest <= 0) return null;
  return (
    <div className="chart">
      <p className="text-[1.12rem] font-bold leading-tight">{title}</p>
      <dl className="bars">
        {bars.map((bar) => {
          const share = Math.max(bar.value, 0) / largest;
          return (
            <div key={bar.label}>
              <dt>
                {bar.label}
                {bar.note ? <small>{bar.note}</small> : null}
              </dt>
              <dd className="figure">{formatBRL(bar.value)}</dd>
              <span
                className="bar"
                data-main={bar.isMain || undefined}
                style={{ "--share": share } as CSSProperties}
                aria-hidden
              />
            </div>
          );
        })}
      </dl>
    </div>
  );
}
