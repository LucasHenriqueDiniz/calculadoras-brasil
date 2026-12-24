import type { TaxFreeBenefitsInput } from "@/lib/calculators/beneficiosFiscais";
import { ETHANOL_YIELD_PERCENT, type CarCostInput } from "@/lib/calculators/carCost";
import type { CltVsPjInput } from "@/lib/calculators/cltVsPj";
import type { ApplianceInput } from "@/lib/calculators/electricityBill";
import { FULL_TIME_WEEK, MIN_NIGHT_PREMIUM, type ExtraPayInput } from "@/lib/calculators/extra-pay";
import type { InssAutonomoInput } from "@/lib/calculators/inssAutonomo";
import type { IrpfInput } from "@/lib/calculators/irpf";
import type { LivingAloneInput } from "@/lib/calculators/livingAlone";
import type { MovingCostInput } from "@/lib/calculators/movingCost";
import type { PetCostInput } from "@/lib/calculators/petCost";
import type { SupplementaryPensionInput } from "@/lib/calculators/previdenciaComplementar";
import type { NetSalaryInput } from "@/lib/calculators/salarioLiquido";
import type { SubscriptionInput } from "@/lib/calculators/subscriptions";

/*
 * The example each calculator opens with. Here, and not in the route, because the home page's
 * display runs the same example: a figure there is the one the calculator then shows.
 */

export const SALARY_DEFAULTS: NetSalaryInput = {
  monthlyGrossSalary: 5000,
  dependants: 0,
  monthlyPrivatePension: 0,
  monthlyMealAllowance: 0,
  monthlyTransportCost: 0,
  hasUnionDue: false,
};

/** What the extra pay section opens with: nothing extra yet, on the longest week the law allows. */
export const EXTRA_PAY_DEFAULTS: ExtraPayInput = {
  schedule: FULL_TIME_WEEK,
  overtimeHours: 0,
  doubleHours: 0,
  nightHours: 0,
  shifts: 15,
  isNightShift: false,
  nightPremium: MIN_NIGHT_PREMIUM,
  hazardGrade: "none",
  isHabitual: true,
};

export const PET_DEFAULTS: PetCostInput = {
  foodPackagePrice: 100,
  foodPackageWeightKg: 10,
  dailyFoodGrams: 200,
  foodMonthly: 180,
  litterAndHygieneMonthly: 50,
  groomingMonthly: 60,
  healthPlanMonthly: 0,
  toysMonthly: 30,
  medicationMonthly: 20,
  vaccinesAnnual: 300,
  checkupsAnnual: 250,
  fleaAndWormAnnual: 240,
  emergencyReserveMonthly: 100,
  quantity: 1,
};

export const IRPF_DEFAULTS: Omit<IrpfInput, "simplifiedRegime"> = {
  grossAnnualIncome: 48000,
  dependants: 0,
  educationDeduction: 0,
  healthDeduction: 0,
  supplementaryPensionDeduction: 0,
};

// The page opens on its plan table's own case, so its first render is an estimate. It used to open
// on 0 months, which renders "a estimativa de benefício aparece zerada" to every visitor with
// nothing saved, Googlebot included, and Google classed the page as a Soft 404 on 2026-11-05.
export const INSS_DEFAULTS: InssAutonomoInput = {
  grossMonthlyIncome: 3000,
  contributedMonths: 360,
  contributorSex: "masculino",
  affiliatedBeforeReform: true,
};

export const CLT_VS_PJ_DEFAULTS: CltVsPjInput = {
  cltGrossSalary: 5000,
  monthlyPjOffer: 6000,
  dependants: 0,
  pjMonthlyCosts: 300,
};

export const PENSION_DEFAULTS: SupplementaryPensionInput = {
  monthlyPgblContribution: 1000,
  annualReturnRate: 8,
  yearsToRetirement: 20,
  grossAnnualIncome: 120_000,
};

export const BENEFITS_DEFAULTS: TaxFreeBenefitsInput = {
  monthlyGrossSalary: 5000,
  monthlyMealAllowance: 800,
  monthlyTransportCost: 0,
};

export const SUBSCRIPTION_DEFAULTS: Omit<SubscriptionInput, "id">[] = [
  { name: "Streaming", category: "Entretenimento", value: 39.9, cycle: "monthly", keep: true },
  { name: "Academia", category: "Saúde", value: 99.9, cycle: "monthly", keep: true },
  { name: "Software", category: "Produtividade", value: 240, cycle: "annual", keep: true },
];

export const MOVING_DEFAULTS: MovingCostInput = {
  truckAndLabor: 1800,
  packingMaterials: 300,
  insurance: 100,
  buildingFees: 0,
  cleaning: 250,
  assembly: 400,
  deposit: 3000,
  firstRent: 1500,
  utilitySetup: 200,
  furniture: 2000,
  appliances: 1000,
  other: 300,
  contingencyPercent: 10,
  distanceKm: 0,
  truckAxles: 2,
};

export const LIVING_ALONE_DEFAULTS: LivingAloneInput = {
  rent: 1200,
  condoFee: 250,
  iptuMonthly: 80,
  electricity: 180,
  water: 80,
  gas: 80,
  internet: 120,
  phone: 60,
  groceries: 700,
  deliveryAndRestaurants: 250,
  transportation: 250,
  cleaningAndHygiene: 120,
  laundry: 0,
  furnitureInstallments: 200,
  subscriptions: 80,
  healthAndMedicine: 100,
  leisure: 250,
  emergencyReserve: 300,
  otherCosts: 100,
  netIncome: 3500,
};

export const CAR_DEFAULTS: CarCostInput = {
  monthlyKm: 800,
  cityConsumptionKmL: 10,
  highwayConsumptionKmL: 13,
  ethanolYieldPercent: ETHANOL_YIELD_PERCENT,
  cityUsePercent: 80,
  gasolinePrice: 6.0,
  ethanolPrice: 4.2,
  dieselPrice: 6.1,
  fuelType: "gasoline",
  carValue: 50000,
  ipvaAnnual: 2000,
  insuranceAnnual: 2500,
  licensingAnnual: 200,
  maintenanceMonthly: 250,
  tiresAnnual: 1200,
  parkingMonthly: 0,
  tollsMonthly: 0,
  washingMonthly: 50,
  finesAndOthersMonthly: 0,
  depreciationAnnualPercent: 8,
};

export const APPLIANCE_DEFAULTS: Omit<ApplianceInput, "id">[] = [
  {
    name: "Geladeira duplex frost free",
    watts: 79,
    hoursPerDay: 24,
    daysPerMonth: 30,
    quantity: 1,
  },
  { name: "Chuveiro elétrico", watts: 5500, hoursPerDay: 0.25, daysPerMonth: 30, quantity: 1 },
  { name: "Ar-condicionado 9.000 BTUs", watts: 900, hoursPerDay: 8, daysPerMonth: 30, quantity: 1 },
  { name: 'TV LED 50"', watts: 100, hoursPerDay: 5, daysPerMonth: 30, quantity: 1 },
  { name: "Notebook", watts: 65, hoursPerDay: 6, daysPerMonth: 22, quantity: 1 },
  { name: "Lâmpada LED", watts: 10, hoursPerDay: 5, daysPerMonth: 30, quantity: 6 },
];
