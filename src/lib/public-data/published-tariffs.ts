import { kwhPrice } from "@/lib/calculators/energy-tariffs";

/**
 * Every tariff ANEEL has published for a distributor, in R$/kWh. The history is large and rarely
 * needed, so it is only downloaded when this is called; without it the answer is an empty list.
 */
export async function publishedTariffs(agent: string): Promise<number[]> {
  try {
    const { ANEEL_TARIFF_SNAPSHOT } = await import("@/data/aneel-tariff-snapshot");
    const distributor = ANEEL_TARIFF_SNAPSHOT.distributors.find((d) => d.agent === agent);
    return distributor?.periods.map(kwhPrice) ?? [];
  } catch {
    return [];
  }
}
