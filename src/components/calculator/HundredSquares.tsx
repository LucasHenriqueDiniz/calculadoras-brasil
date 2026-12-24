import { hundredSquares } from "@/lib/hundred";
import { cn } from "@/lib/utils";

export interface Part {
  key: string;
  label: string;
  value: number;
  color: string;
}

/** A hundred squares in the colours of the parts of a total, in the order given. */
export function HundredSquares({
  parts,
  label,
  activeKey = null,
  onActivate,
  className,
}: {
  parts: Part[];
  label: string;
  activeKey?: string | null;
  onActivate?: (key: string | null) => void;
  className?: string;
}) {
  const squares = hundredSquares(parts.map((part) => part.value));
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("squares", className)}
      onMouseLeave={() => onActivate?.(null)}
    >
      {parts.flatMap((part, p) =>
        Array.from({ length: squares[p] }, (_, i) => (
          <i
            key={`${part.key}-${i}`}
            style={{ backgroundColor: part.color }}
            data-dim={(activeKey !== null && activeKey !== part.key) || undefined}
            onMouseEnter={() => onActivate?.(part.key)}
          />
        )),
      )}
    </div>
  );
}

/** The parts of a salary as they would leave a hundred-real note. */
export function OutOfHundred({ parts }: { parts: Part[] }) {
  const squares = hundredSquares(parts.map((part) => part.value));
  const shown = parts.flatMap((part, i) =>
    squares[i] > 0 ? [{ ...part, count: squares[i] }] : [],
  );
  if (shown.length === 0) return null;
  return (
    <div className="chart">
      <p className="text-[1.12rem] font-bold leading-tight">De cada R$ 100:</p>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-center gap-x-9 gap-y-5 sm:grid-cols-2">
        <HundredSquares
          parts={shown}
          label={shown.map((part) => `R$ ${part.count} ${part.label}`).join(", ")}
        />
        <ul className="grid gap-3" aria-hidden>
          {shown.map((part) => (
            <li key={part.key} className="flex items-center gap-3">
              <span className="swatch" style={{ backgroundColor: part.color }} />
              <span className="figure min-w-[2ch] text-[1.5rem] font-bold leading-none">
                {part.count}
              </span>
              {part.label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
