import { describe, expect, it } from "vitest";
import { billInWords, tariffInWords } from "@/components/calculator/electricity/billInWords";
import { nextQuestion } from "@/components/calculator/guide/useGuide";
import { discountsInWords } from "@/components/calculator/net-salary/salarySteps";
import { SALARY_DEFAULTS } from "@/data/calculator-defaults";
import { calculateNetSalary } from "@/lib/calculators/salarioLiquido";

const plain = (text: string) => text.replaceAll("\u00a0", " ");

describe("nextQuestion", () => {
  const order = ["salary", "dependants", "transport"] as const;
  const after = (...answered: string[]) => nextQuestion<string>(order, "done", answered);

  it("asks in order, and goes to the result when nothing is open", () => {
    expect(after()).toBe("salary");
    expect(after("salary")).toBe("dependants");
    expect(after("salary", "dependants", "transport")).toBe("done");
  });

  it("goes back to the result after an answer is changed, without asking the others again", () => {
    expect(after("salary", "dependants", "transport", "salary")).toBe("done");
  });
});

describe("tariffInWords", () => {
  const say = (changes: Partial<Parameters<typeof tariffInWords>[0]>) =>
    tariffInWords({
      tariff: 0.80423,
      isBeforeTaxes: true,
      distributor: "CPFL-PAULISTA",
      isLoading: false,
      isMissing: false,
      ...changes,
    });

  it("names the distributor only when the tariff is of that one", () => {
    expect(say({})).toBe("ANEEL, CPFL Paulista, antes dos impostos");
    expect(say({ distributor: "" })).toBe("ANEEL, antes dos impostos");
    expect(say({ isMissing: true })).toBe("A ANEEL não respondeu. Ficou a tarifa de antes.");
    expect(say({ isLoading: true })).toBe("Buscando a tarifa na ANEEL");
  });

  it("does not credit ANEEL with a typed tariff or with the example", () => {
    expect(say({ isBeforeTaxes: false })).toBe("Tarifa que você informou");
    expect(say({ tariff: 0.95, isMissing: true })).toBe("Tarifa de exemplo, com impostos");
  });
});

describe("discountsInWords", () => {
  const say = (changes: Partial<typeof SALARY_DEFAULTS>) =>
    plain(discountsInWords(calculateNetSalary({ ...SALARY_DEFAULTS, ...changes })));

  it("names only what was taken", () => {
    // INSS of R$ 2.500: 7,5% of 1.621,00 (121,575, cut to 121,57) + 9% of 879,00 (79,11).
    expect(say({ monthlyGrossSalary: 2500 })).toBe("De R$ 2.500,00 saem R$ 200,68 de INSS.");
    expect(say({ monthlyGrossSalary: 6000 })).toMatch(
      /^De R\$ 6\.000,00 saem R\$ [\d.,]+ de INSS e R\$ 385,11 de IRPF\.$/,
    );
    expect(say({ monthlyGrossSalary: 0 })).toBe("");
  });
});

describe("billInWords", () => {
  const say = (total: number, bill: number, isBeforeTaxes: boolean) =>
    plain(billInWords({ total, bill, isBeforeTaxes }));

  it("says what is left of the bill, and counts the taxes only when the tariff leaves them out", () => {
    expect(say(150, 200, true)).toBe(
      "Sua conta veio R$ 200,00. O que falta vem de impostos, iluminação pública e aparelhos fora da lista.",
    );
    expect(say(150, 200, false)).toBe(
      "Sua conta veio R$ 200,00. O que falta vem de iluminação pública e aparelhos fora da lista.",
    );
  });

  it("warns when the appliances cost more than the bill that came", () => {
    expect(say(250, 200, false)).toMatch(/^Passou da sua conta de R\$ 200,00\./);
  });

  it("has nothing to compare with when the bill was skipped", () => {
    expect(say(150, 0, false)).toBe("");
    expect(say(150, 0, true)).toBe("Pela tarifa da ANEEL, sem os impostos.");
  });
});
