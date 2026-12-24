import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A table on continuous form paper, which scrolls sideways when it is wider than the screen. A
 * table has nothing focusable inside, so without a tab stop of its own a keyboard user can never
 * scroll to the hidden columns (WCAG 2.1.1). The region takes focus itself and is named after the
 * element `labelledBy` points at, usually the table's caption, so a screen reader says what it is
 * when focus lands on it.
 */
export function ScrollRegion({
  labelledBy,
  className,
  children,
}: {
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("fanfold", className)}>
      <div role="region" aria-labelledby={labelledBy} tabIndex={0} className="fanfold-scroll">
        {children}
      </div>
    </div>
  );
}
