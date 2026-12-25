import { APPLIANCE_PRESETS, type ApplianceInput } from "@/lib/calculators/electricityBill";
import { formatPlain } from "@/lib/format";

/** An answer to "how long is it on", as one key. */
export interface UseOption {
  label: string;
  hoursPerDay: number;
  daysPerMonth: number;
  /** Lamps are asked for by how many are on, not by for how long. */
  quantity?: number;
}

export interface HomeAppliance {
  id: string;
  /** What is written on its key, under the drawing. */
  name: string;
  /** The rows of the catalogue it stands for. The first one is what choosing the key adds. */
  presets: { name: string; label: string }[];
  /** What the keys below answer. Without uses, the appliance is on all day. */
  useQuestion?: string;
  uses: UseOption[];
  /** How many its key adds, when a home never has only one. */
  quantity?: number;
}

const hours = (label: string, hoursPerDay: number, daysPerMonth = 30): UseOption => ({
  label,
  hoursPerDay,
  daysPerMonth,
});

/** Four weeks a month, so that three times a week is the catalogue's own twelve days. */
const weekly = (hoursPerDay: number, times: readonly number[]): UseOption[] => [
  ...times.map((count) => hours(`${count}x por semana`, hoursPerDay, count * 4)),
  hours("Todo dia", hoursPerDay, 30),
];

const lamps = (quantity: number): UseOption => ({ ...hours(String(quantity), 5), quantity });

const HOURS_ON = [
  hours("2 horas", 2),
  hours("4 horas", 4),
  hours("6 horas", 6),
  hours("8 horas", 8),
  hours("12 horas", 12),
  hours("O dia todo", 24),
];

const WORKING_HOURS = [2, 4, 6, 8, 10, 12].map((count) => hours(`${count} horas`, count, 22));

const only = (name: string) => [{ name, label: name }];

/**
 * The appliances of APPLIANCE_PRESETS as a visitor sees them at home, the usual ones first. The
 * watts and the typical use stay in that catalogue. A test holds the two together: every preset is
 * here once, and its typical use is one of the keys.
 */
export const HOME_APPLIANCES: HomeAppliance[] = [
  {
    id: "fridge",
    name: "Geladeira",
    presets: [
      { name: "Geladeira duplex frost free", label: "Duplex" },
      { name: "Geladeira 1 porta frost free", label: "1 porta" },
    ],
    uses: [],
  },
  {
    id: "shower",
    name: "Chuveiro elétrico",
    presets: only("Chuveiro elétrico"),
    useQuestion: "Tempo de banho por dia, somando todos da casa",
    uses: [
      hours("15 minutos", 0.25),
      hours("30 minutos", 0.5),
      hours("45 minutos", 0.75),
      hours("1 hora", 1),
      hours("1 hora e meia", 1.5),
      hours("2 horas", 2),
    ],
  },
  {
    id: "air-conditioner",
    name: "Ar-condicionado",
    presets: [
      { name: "Ar-condicionado 9.000 BTUs", label: "9.000 BTUs" },
      { name: "Ar-condicionado 12.000 BTUs", label: "12.000 BTUs" },
    ],
    useQuestion: "Tempo ligado por dia",
    uses: HOURS_ON,
  },
  {
    id: "fan",
    name: "Ventilador",
    presets: only("Ventilador"),
    useQuestion: "Tempo ligado por dia",
    uses: HOURS_ON,
  },
  {
    id: "tv",
    name: "TV",
    presets: only('TV LED 50"'),
    useQuestion: "Tempo ligada por dia",
    uses: [
      hours("1 hora", 1),
      hours("3 horas", 3),
      hours("5 horas", 5),
      hours("8 horas", 8),
      hours("12 horas", 12),
      hours("O dia todo", 24),
    ],
  },
  {
    id: "lamp",
    name: "Lâmpadas",
    presets: only("Lâmpada LED"),
    useQuestion: "Quantas ficam acesas, 5 horas por noite",
    uses: [1, 2, 4, 6, 10, 15].map(lamps),
    quantity: 6,
  },
  {
    id: "washer",
    name: "Máquina de lavar",
    presets: only("Máquina de lavar"),
    useQuestion: "Lavagens, de 1 hora cada",
    uses: weekly(1, [1, 2, 3, 4, 5]),
  },
  {
    id: "iron",
    name: "Ferro de passar",
    presets: only("Ferro de passar"),
    useQuestion: "Vezes que você passa roupa, meia hora cada",
    uses: weekly(0.5, [1, 2, 3]),
  },
  {
    id: "microwave",
    name: "Micro-ondas",
    presets: only("Micro-ondas"),
    useQuestion: "Tempo ligado por dia",
    uses: [
      hours("Uns 5 minutos", 0.1),
      hours("Uns 20 minutos", 0.3),
      hours("Meia hora", 0.5),
      hours("1 hora", 1),
    ],
  },
  {
    id: "notebook",
    name: "Notebook",
    presets: only("Notebook"),
    useQuestion: "Tempo ligado por dia, 22 dias no mês",
    uses: WORKING_HOURS,
  },
  {
    id: "desktop",
    name: "Computador",
    presets: only("Computador desktop"),
    useQuestion: "Tempo ligado por dia, 22 dias no mês",
    uses: WORKING_HOURS,
  },
  { id: "freezer", name: "Freezer", presets: only("Freezer"), uses: [] },
  {
    id: "oven",
    name: "Forno elétrico",
    presets: only("Forno elétrico"),
    useQuestion: "Vezes que você usa, meia hora cada",
    uses: [
      hours("1x por semana", 0.5, 4),
      hours("2x por semana", 0.5, 8),
      hours("Dia sim, dia não", 0.5, 15),
      hours("Todo dia", 0.5, 30),
    ],
  },
  {
    id: "dryer",
    name: "Secadora",
    presets: only("Secadora"),
    useQuestion: "Vezes que você usa, 1 hora cada",
    uses: weekly(1, [1, 2, 3]),
  },
  { id: "router", name: "Roteador Wi-Fi", presets: only("Roteador Wi-Fi"), uses: [] },
  {
    id: "coffee-maker",
    name: "Cafeteira",
    presets: only("Cafeteira"),
    useQuestion: "Tempo ligada por dia",
    uses: [
      hours("Uns 10 minutos", 0.2),
      hours("Meia hora", 0.5),
      hours("1 hora", 1),
      hours("2 horas", 2),
    ],
  },
  {
    id: "vacuum",
    name: "Aspirador de pó",
    presets: only("Aspirador de pó"),
    useQuestion: "Vezes que você usa, uns 10 minutos cada",
    uses: weekly(0.2, [1, 2, 3]),
  },
  {
    id: "hair-dryer",
    name: "Chapinha ou secador",
    presets: only("Chapinha / secador"),
    useQuestion: "Vezes que você usa, uns 5 minutos cada",
    uses: weekly(0.1, [1, 2, 3, 4, 5]),
  },
];

/** The appliance a row of the form is about, or undefined for one the visitor named. */
export function homeApplianceOf(row: Pick<ApplianceInput, "name">): HomeAppliance | undefined {
  return HOME_APPLIANCES.find(({ presets }) => presets.some(({ name }) => name === row.name));
}

/** The appliance at its typical use, as its key adds it. */
export function typicalRow({ presets, quantity = 1 }: HomeAppliance): Omit<ApplianceInput, "id"> {
  const preset = APPLIANCE_PRESETS.find(({ name }) => name === presets[0].name);
  if (!preset) throw new Error(`no appliance preset named ${presets[0].name}`);
  return { ...preset, quantity };
}

/** Another model of the same appliance: its name and its watts, and the use that was chosen. */
export function modelPatch(presetName: string): Partial<ApplianceInput> {
  const preset = APPLIANCE_PRESETS.find(({ name }) => name === presetName);
  return preset ? { name: preset.name, watts: preset.watts } : {};
}

export function isUseOf(option: UseOption, row: ApplianceInput): boolean {
  return (
    option.hoursPerDay === row.hoursPerDay &&
    option.daysPerMonth === row.daysPerMonth &&
    (option.quantity === undefined || option.quantity === row.quantity)
  );
}

/** How much a row is used, on one line: "2 aparelhos, 5 horas por dia". */
export function useInWords(row: ApplianceInput): string {
  const appliance = homeApplianceOf(row);
  const option = appliance?.uses.find((use) => isUseOf(use, row));
  if (option?.quantity !== undefined) {
    return row.quantity === 1 ? "1 acesa" : `${row.quantity} acesas`;
  }
  const isPerDay = appliance?.useQuestion?.startsWith("Tempo") && option?.hoursPerDay !== 24;
  const time =
    (option && isPerDay ? `${option.label} por dia` : option?.label) ??
    (row.hoursPerDay === 24 && row.daysPerMonth >= 30
      ? "O dia todo"
      : `${formatPlain(row.hoursPerDay)} h por dia, ${row.daysPerMonth} dias`);
  return row.quantity > 1 ? `${row.quantity} aparelhos, ${time}` : time;
}
