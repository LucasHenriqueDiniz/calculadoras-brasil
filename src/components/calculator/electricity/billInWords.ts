import { distributorName } from "@/data/distributor-names";
import { EXAMPLE_TARIFF } from "@/lib/calculators/electricityBill";
import { formatBRL } from "@/lib/format";

interface BillComparison {
  /** What the appliances on the list cost in a month. */
  total: number;
  /** The last bill, or zero when the visitor skipped it. */
  bill: number;
  /** The tariff came from ANEEL, which publishes it before ICMS, PIS and Cofins. */
  isBeforeTaxes: boolean;
}

/** Sets the appliances against the bill that came, and says what the difference is made of. */
export function billInWords({ total, bill, isBeforeTaxes }: BillComparison): string {
  if (bill <= 0) return isBeforeTaxes ? "Pela tarifa da ANEEL, sem os impostos." : "";
  if (total > bill) {
    return `Passou da sua conta de ${formatBRL(bill)}. Algum aparelho fica ligado menos tempo do que está na lista.`;
  }
  const rest = [
    ...(isBeforeTaxes ? ["impostos"] : []),
    "iluminação pública",
    "aparelhos fora da lista",
  ];
  return `Sua conta veio ${formatBRL(bill)}. O que falta vem de ${new Intl.ListFormat("pt-BR").format(rest)}.`;
}

interface TariffSource {
  tariff: number;
  isBeforeTaxes: boolean;
  /** ANEEL's acronym, or empty after a change of state. */
  distributor: string;
  isLoading: boolean;
  /** ANEEL had nothing for the distributor just chosen, so the tariff is still the one before. */
  isMissing: boolean;
}

/** Where the tariff on the tape came from. */
export function tariffInWords(source: TariffSource): string {
  if (source.isLoading) return "Buscando a tarifa na ANEEL";
  if (source.tariff === EXAMPLE_TARIFF) return "Tarifa de exemplo, com impostos";
  if (source.isMissing) return "A ANEEL não respondeu. Ficou a tarifa de antes.";
  if (!source.isBeforeTaxes) return "Tarifa que você informou";
  return ["ANEEL", source.distributor && distributorName(source.distributor), "antes dos impostos"]
    .filter(Boolean)
    .join(", ");
}
