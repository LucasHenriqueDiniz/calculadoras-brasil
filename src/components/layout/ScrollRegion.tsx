import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A box that scrolls sideways when its content is wider than the screen, such as a wide
 * table on a phone. A table has nothing focusable inside, so without a tab stop of its own
 * a keyboard user can never scroll to the hidden columns (WCAG 2.1.1). The region takes
 * focus itself and is named after the element `labelledBy` points at, usually the table's
 * caption, so a screen reader says what it is when focus lands on it.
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
    <div
      role="region"
      aria-labelledby={labelledBy}
      tabIndex={0}
      className={cn(
        "overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      {children}
    </div>
  );
}
