import type { ReactNode } from "react";

interface SheetProps {
  /** Beside the sheet, on the desk; above its text on a phone. */
  index?: ReactNode;
  children: ReactNode;
}

/** Paper for a long read. Inside a <PageHeader> it comes out of the machine. */
export function Sheet({ index, children }: SheetProps) {
  return (
    <div className="printout" data-indexed={index ? true : undefined}>
      {index ? <div className="printout-index">{index}</div> : null}
      <div className="sheet">{children}</div>
    </div>
  );
}
