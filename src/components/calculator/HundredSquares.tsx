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
    <>
      <p className="mb-2.5 font-medium">De cada R$ 100:</p>
      <HundredSquares
        parts={shown}
        label={shown.map((part) => `R$ ${part.count} ${part.label}`).join(", ")}
      />
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.93rem]" aria-hidden>
        {shown.map((part) => (
          <li key={part.key} className="flex items-center gap-2">
            <span className="swatch" style={{ backgroundColor: part.color }} />
            {part.count} {part.label}
          </li>
        ))}
      </ul>
    </>
  );
}
