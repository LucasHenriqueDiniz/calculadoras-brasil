import { Link } from "@tanstack/react-router";
import type { CalculatorMeta } from "@/data/calculators";
import { cn } from "@/lib/utils";
import { keyTone } from "./keyTone";

/** A link to a calculator, as the key that opens it. */
export function CalculatorKey({
  calculator,
  hasTagline = false,
  className,
}: {
  calculator: CalculatorMeta;
  /** Says what it answers, on a screen with room for it. */
  hasTagline?: boolean;
  className?: string;
}) {
  const Icon = calculator.icon;
  return (
    <Link
      to={calculator.path}
      className={cn("key justify-start text-left", keyTone(calculator), className)}
    >
      <Icon aria-hidden />
      <span className="min-w-0">
        <span className="block hyphens-auto [overflow-wrap:anywhere]">{calculator.shortTitle}</span>
        {hasTagline ? (
          <span className="mt-0.5 hidden text-base font-normal leading-snug text-lcd-soft sm:block">
            {calculator.tagline}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
