import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MachineProps {
  /** What is engraved above the display. */
  plate: string;
  className?: string;
  children: ReactNode;
}

/** The body of the calculator: a display, usually with keys under it. */
export function Machine({ plate, className, children }: MachineProps) {
  return (
    <div className={cn("machine", className)}>
      <p className="machine-plate">{plate}</p>
      {children}
    </div>
  );
}
