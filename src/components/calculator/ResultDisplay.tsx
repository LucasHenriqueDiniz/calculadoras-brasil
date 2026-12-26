import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { useKeypadSnapshot } from "./keypad/context";

/** The one number a calculator is for, as its display shows it. */
export interface MainResult {
  title: string;
  value: string;
  description?: string;
  secondaryLabel?: string;
  secondaryValue?: string;
  /** What limits the number today, as an INSS table that is about to change. */
  note?: string | null;
}

/** A figure as large as the display takes, which writes itself again when it changes. */
export function LcdValue({ value, className }: { value: string; className?: string }) {
  const [first] = useState(value);
  return (
    <span
      key={value}
      className={cn("lcd-value", value !== first && "lcd-type", className)}
      style={{ "--chars": value.length } as CSSProperties}
    >
      {value}
    </span>
  );
}

/** The display of a calculator: the field the keys write in, and the result they lead to. */
export function ResultDisplay({
  result,
  ref,
}: {
  result: MainResult;
  ref: RefObject<HTMLDivElement | null>;
}) {
  const { active, position, count, isDocked } = useKeypadSnapshot();
  const secondary = result.secondaryValue
    ? [result.secondaryLabel, result.secondaryValue].filter(Boolean).join(": ")
    : null;

  return (
    <div ref={ref} className="lcd bench-display">
      <div className="bench-field" data-writing={isDocked || undefined}>
        <p className="bench-field-label">
          <span>{active?.label}</span>
        </p>
        <p className="bench-field-value figure">
          {active ? [active.prefix, active.text, active.suffix].filter(Boolean).join(" ") : null}
        </p>
        <p className="bench-steps" aria-hidden>
          {Array.from({ length: count }, (_, i) => (
            <i key={i} data-on={i < position || undefined} />
          ))}
        </p>
      </div>
      <div className="bench-result lcd-rule">
        <p className="font-semibold">{result.title}</p>
        <output className="block">
          <LcdValue value={result.value} />
        </output>
        <div className="bench-result-notes">
          {result.description ? <p>{result.description}</p> : null}
          {secondary ? <p>{secondary}</p> : null}
          {result.note ? <p>{result.note}</p> : null}
        </div>
      </div>
    </div>
  );
}

/** The result at the top of a phone's screen, while the form is there and the display is not. */
export function ResultBar({
  result,
  displayRef,
  formRef,
}: {
  result: MainResult;
  displayRef: RefObject<HTMLElement | null>;
  formRef: RefObject<HTMLElement | null>;
}) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const display = displayRef.current;
    const form = formRef.current;
    if (!display || !form) return;
    const inView = new Map<Element, boolean>([
      [display, true],
      [form, false],
    ]);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) inView.set(entry.target, entry.isIntersecting);
        setIsOpen(!inView.get(display) && inView.get(form) === true);
      },
      // What is behind the bar itself does not count as in view.
      { rootMargin: "-64px 0px 0px" },
    );
    observer.observe(display);
    observer.observe(form);
    return () => observer.disconnect();
  }, [displayRef, formRef]);

  return (
    <div className="result-bar" data-open={isOpen || undefined} aria-hidden>
      <p>
        <span>{result.title}</span>
        <span className="figure">{result.value}</span>
      </p>
    </div>
  );
}
