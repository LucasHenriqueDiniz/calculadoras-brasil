import { APPLIANCE_PRESETS, typicalUseOf } from "@/lib/calculators/electricityBill";

export const kwh = (value: number) =>
  `${value.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} kWh`;

export const FRIDGE = typicalUseOf("Geladeira duplex frost free");
export const FRIDGE_ONE_DOOR = typicalUseOf("Geladeira 1 porta frost free");
export const SHOWER = typicalUseOf("Chuveiro elétrico");
export const AC_9000 = typicalUseOf("Ar-condicionado 9.000 BTUs");
export const AC_12000 = typicalUseOf("Ar-condicionado 12.000 BTUs");
export const WASHER = typicalUseOf("Máquina de lavar");

export const PRESET_TABLE = APPLIANCE_PRESETS.map((preset) => typicalUseOf(preset.name)).sort(
  (a, b) => b.kwhPerMonth - a.kwhPerMonth,
);
