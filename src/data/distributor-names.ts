import { DISTRIBUTOR_PAGES } from "./distributor-pages";

/**
 * The name a visitor searches for, where ANEEL's `SigAgente` is a legal acronym nobody types:
 * "ELETROPAULO" trades as Enel São Paulo. Only the distributors with a page of their own have one,
 * checked against their own sites in src/data/distributor-pages.ts; every other distributor shows
 * ANEEL's acronym.
 */
export const DISTRIBUTOR_NAMES: Readonly<Record<string, string>> = Object.fromEntries(
  DISTRIBUTOR_PAGES.map((page) => [page.agent, page.name]),
);

export function distributorName(agent: string): string {
  return DISTRIBUTOR_NAMES[agent] ?? agent;
}

/**
 * How the distributor field lists one: under its name, with ANEEL's acronym beside it when the two
 * differ. The field searches both, and the name without its accents, since "ceara" is how it gets
 * typed. The acronym stays the value, because it is what ANEEL is asked for and what is saved.
 */
export function distributorOption({ distributor, uf }: { distributor: string; uf: string }) {
  const label = distributorName(distributor);
  return {
    value: distributor,
    label,
    description: label === distributor ? uf : distributor,
    keywords: [label.normalize("NFD").replace(/\p{Diacritic}/gu, "")],
  };
}
