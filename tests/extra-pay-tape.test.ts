import { describe, expect, it } from "vitest";
import { extraPayRows, extraPayWarnings } from "@/components/calculator/net-salary/extraPayTape";
import { EXTRA_PAY_DEFAULTS } from "@/data/calculator-defaults";
import { type ExtraPayInput } from "@/lib/calculators/extra-pay";
import { VALUES_2026, calculateExtraPay } from "./values-2026";

const SALARY = 3150;

function tape(changes: Partial<ExtraPayInput>) {
  const input = { ...EXTRA_PAY_DEFAULTS, ...changes };
  const result = calculateExtraPay(SALARY, input);
  const weeklyRest = extraPayRows(SALARY, input, result, VALUES_2026).find((row) =>
    row.label.includes("DSR"),
  );
  return { weeklyRest: weeklyRest?.subtext, warnings: extraPayWarnings(input, result) };
}

describe("extraPayRows — what the weekly rest comes from", () => {
  it("names the Sunday hours when they are all there is", () => {
    expect(tape({ doubleHours: 8 }).weeklyRest).toBe("Um sexto das horas em domingo ou feriado.");
  });

  it("names every source the visitor has", () => {
    expect(tape({ overtimeHours: 10, doubleHours: 8, nightHours: 7 }).weeklyRest).toBe(
      "Um sexto das horas extras, das horas em domingo ou feriado e do adicional noturno.",
    );
  });

  it("says where the night share went in 12x36", () => {
    expect(tape({ schedule: "12x36", isNightShift: true, overtimeHours: 10 }).weeklyRest).toBe(
      "Um sexto das horas extras. O do adicional noturno já está no salário da escala.",
    );
  });
});

describe("extraPayWarnings", () => {
  it("warns of a night premium below the law only when there are night hours", () => {
    expect(tape({ nightHours: 70, nightPremium: 2 }).warnings).toEqual([
      "O adicional noturno é de pelo menos 20% (CLT, art. 73), e a conta está com 2%.",
    ]);
    expect(tape({ nightHours: 70 }).warnings).toEqual([]);
    expect(tape({ nightPremium: 2 }).warnings).toEqual([]);
  });

  it("warns of the 12x36 month that passes the average", () => {
    // 16 × 12 = 192 h; 42 × 31 ÷ 7 = 186 h.
    const { warnings } = tape({ schedule: "12x36", shifts: 16 });
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("em pelo menos 6 h no mês");
    expect(tape({ schedule: "12x36", shifts: 15 }).warnings).toEqual([]);
  });
});
