/** The steps every visitor goes through. Only the appliances have to be answered. */
export const ELECTRICITY_STEPS = ["bill", "state", "appliances"] as const;

export type ElectricityStep =
  | (typeof ELECTRICITY_STEPS)[number]
  | "distributor"
  | "done"
  | "more"
  | "tariff"
  | "consumption"
  | "watts";
