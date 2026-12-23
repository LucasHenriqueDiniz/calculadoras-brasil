import { buildColorMap } from "@/lib/chart-colors";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useId, useMemo, useState } from "react";
import { LoaderCircle, Plus, Table as TableIcon, Trash2 } from "lucide-react";
import { CalculatorLayout, FormSection } from "@/components/calculator/CalculatorLayout";
import { SearchableSelectField } from "@/components/calculator/SearchableSelectField";
import { NumberInput, SelectField } from "@/components/calculator/fields";
import {
  DisclaimerBox,
  ResultSummaryCard,
  SimpleBarChart,
  WarningList,
  type BreakdownRow,
} from "@/components/calculator/results";
import { FAQSection } from "@/components/calculator/FAQSection";
import { ElectricityArticle } from "@/components/calculator/electricity/ElectricityArticle";
import { ApplianceTableSection } from "@/components/calculator/electricity/ApplianceTableSection";
import { KwhPriceSection } from "@/components/calculator/electricity/KwhPriceSection";
import { FAQ } from "@/components/calculator/electricity/faq";
import { RelatedCalculators } from "@/components/calculator/RelatedCalculators";
import { RelatedPosts } from "@/components/calculator/RelatedPosts";
import { CopyResultButton, ResetButton, ShareResultButton } from "@/components/calculator/actions";
import { PublicDataField } from "@/components/public-data/PublicDataField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getCalculator, relatedPostsFor } from "@/data/calculators";
import { distributorOption } from "@/data/distributor-names";
import { distributorPageByAgent } from "@/data/distributor-pages";
import { formatBRL, formatNumber } from "@/lib/format";
import {
  APPLIANCE_PRESETS,
  EXAMPLE_TARIFF,
  calculateElectricityBill,
  type ApplianceInput,
  type ElectricityResult,
} from "@/lib/calculators/electricityBill";
import { getEnergyDistributors, getEnergyTariff } from "@/lib/public-data/client";
import { createLatestLookup } from "@/lib/public-data/latest-lookup";
import { publishedTariffs } from "@/lib/public-data/published-tariffs";
import type { EnergyDistributorOption } from "@/lib/public-data/types";
import { BRAZILIAN_STATES } from "@/lib/public-data/states";
import { isTypedValue, type ValueOrigin } from "@/lib/public-data/value-origin";
import { absoluteUrl } from "@/lib/site";
import { calculatorStructuredData } from "@/lib/structured-data";
import { usePersistedState } from "@/lib/usePersistedState";
import { ScrollRegion } from "@/components/layout/ScrollRegion";

const meta = getCalculator("conta-de-luz")!;
const PAGE_TITLE = "Calculadora de conta de luz por aparelho";
const PAGE_DESCRIPTION =
  "Calcule o consumo mensal em kWh e o custo aproximado de cada aparelho da sua casa usando potência, tempo de uso e tarifa.";
const SEARCH_TITLE = "Calculadora de conta de luz: kWh em reais e por aparelho";
const SEARCH_DESCRIPTION =
  "Converta kWh em reais e veja quanto cada aparelho gasta por mês, com a tarifa da sua distribuidora ou com o valor da sua conta.";

let _id = 0;
const nextId = () => `a${++_id}_${Date.now().toString(36)}`;

/** Builds a list row from a preset-shaped source, defaulting to a single unit. */
function newAppliance(source: Omit<ApplianceInput, "id" | "quantity">): ApplianceInput {
  return { id: nextId(), ...source, quantity: 1 };
}

const DEFAULT_APPLIANCES: ApplianceInput[] = [
  {
    id: nextId(),
    name: "Geladeira duplex frost free",
    watts: 79,
    hoursPerDay: 24,
    daysPerMonth: 30,
    quantity: 1,
  },
  {
    id: nextId(),
    name: "Chuveiro elétrico",
    watts: 5500,
    hoursPerDay: 0.25,
    daysPerMonth: 30,
    quantity: 1,
  },
  {
    id: nextId(),
    name: "Ar-condicionado 9.000 BTUs",
    watts: 900,
    hoursPerDay: 8,
    daysPerMonth: 30,
    quantity: 1,
  },
  { id: nextId(), name: 'TV LED 50"', watts: 100, hoursPerDay: 5, daysPerMonth: 30, quantity: 1 },
  { id: nextId(), name: "Notebook", watts: 65, hoursPerDay: 6, daysPerMonth: 22, quantity: 1 },
  { id: nextId(), name: "Lâmpada LED", watts: 10, hoursPerDay: 5, daysPerMonth: 30, quantity: 6 },
];

interface PublicFieldState {
  isLoading: boolean;
  isManual: boolean;
  isStale: boolean;
  sourceName?: string;
  sourceLastUpdated?: string | null;
  sourceUrl?: string;
  error?: string | null;
}

const MANUAL_TARIFF: PublicFieldState = { isLoading: false, isManual: true, isStale: false };

const DISTRIBUTORS_ERROR =
  "Não foi possível carregar a lista da ANEEL. Digite a tarifa da sua fatura.";

interface TariffSectionProps {
  uf: string;
  distributor: string;
  distributors: EnergyDistributorOption[];
  isLoadingDistributors: boolean;
  distributorsError: string | null;
  tariff: number;
  tariffState: PublicFieldState;
  onUfChange: (value: string) => void;
  onDistributorChange: (value: string) => void;
  onRefresh: () => void;
  onTariffChange: (value: number) => void;
}

function TariffSection({
  uf,
  distributor,
  distributors,
  isLoadingDistributors,
  distributorsError,
  tariff,
  tariffState,
  onUfChange,
  onDistributorChange,
  onRefresh,
  onTariffChange,
}: TariffSectionProps) {
  // The saved distributor keeps its name on the field while the list loads, or if it never does.
  const isListed = distributors.some((item) => item.distributor === distributor);
  const options = distributor && !isListed ? [{ distributor, uf }, ...distributors] : distributors;

  return (
    <FormSection
      title="Tarifa de energia"
      description="Selecione seu estado e distribuidora para buscar a tarifa pública da ANEEL — ou informe o valor da sua fatura manualmente."
    >
      <SelectField
        label="Estado da unidade consumidora"
        value={uf}
        onChange={onUfChange}
        options={[...BRAZILIAN_STATES]}
      />
      <SearchableSelectField
        label="Distribuidora"
        value={distributor}
        onChange={onDistributorChange}
        options={options.map(distributorOption)}
        placeholder={isLoadingDistributors ? "Carregando distribuidoras..." : "Selecionar"}
        searchPlaceholder="Buscar distribuidora..."
        emptyText="Nenhuma distribuidora encontrada."
        error={distributorsError}
        disabled={isLoadingDistributors}
        hint="A lista vem da API pública da ANEEL. A UF selecionada é usada na consulta da tarifa."
      />
      <p className="text-sm text-muted-foreground sm:col-span-2">
        {distributorPageByAgent(distributor) ? (
          <>
            <Link
              to="/tarifa-de-energia/$slug"
              params={{ slug: distributorPageByAgent(distributor)?.slug ?? "" }}
              className="text-primary underline underline-offset-2"
            >
              Histórico da tarifa da {distributorPageByAgent(distributor)?.name}
            </Link>{" "}
            ·{" "}
          </>
        ) : null}
        <Link to="/tarifa-de-energia" className="text-primary underline underline-offset-2">
          Comparar com as outras distribuidoras
        </Link>
      </p>
      <div className="sm:col-span-2">
        <Button
          type="button"
          variant="outline"
          onClick={onRefresh}
          disabled={tariffState.isLoading || !distributor.trim()}
          className="w-full"
        >
          {tariffState.isLoading ? <LoaderCircle className="animate-spin" /> : null}
          Atualizar tarifa da ANEEL
        </Button>
      </div>
      <div className="sm:col-span-2">
        <PublicDataField
          label="Tarifa em R$/kWh"
          value={tariff}
          onManualChange={onTariffChange}
          {...tariffState}
          helperText="Prefira o valor total da sua fatura, já com impostos e bandeira."
        />
      </div>
    </FormSection>
  );
}

interface ApplianceRowProps {
  appliance: ApplianceInput;
  tariff: number;
  onPatch: (id: string, patch: Partial<ApplianceInput>) => void;
  onRemove: (id: string) => void;
}

function ApplianceRow({ appliance: a, tariff, onPatch, onRemove }: ApplianceRowProps) {
  // The appliance id carries a timestamp and differs between server and client, so the DOM id
  // comes from useId, which both renders derive from the row's position in the tree.
  const nameId = useId();
  return (
    <li className="space-y-3 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex-1 space-y-1.5">
          <Label htmlFor={nameId} className="text-sm font-medium">
            Nome do aparelho
          </Label>
          <Input
            id={nameId}
            value={a.name}
            onChange={(e) => onPatch(a.id, { name: e.target.value })}
          />
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(a.id)}
          aria-label={`Remover ${a.name}`}
          className="mt-6 text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <NumberInput
          label="Potência"
          value={a.watts}
          onChange={(v) => onPatch(a.id, { watts: v })}
          suffix="W"
          step={10}
        />
        <NumberInput
          label="Horas/dia"
          value={a.hoursPerDay}
          onChange={(v) => onPatch(a.id, { hoursPerDay: v })}
          step={0.25}
          max={24}
        />
        <NumberInput
          label="Dias/mês"
          value={a.daysPerMonth}
          onChange={(v) => onPatch(a.id, { daysPerMonth: v })}
          step={1}
          max={31}
        />
        <NumberInput
          label="Quantidade"
          value={a.quantity}
          onChange={(v) => onPatch(a.id, { quantity: Math.max(1, Math.floor(v)) })}
          step={1}
          min={1}
        />
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">
        Consumo:{" "}
        {formatNumber(
          (a.watts *
            Math.min(24, a.hoursPerDay) *
            Math.min(31, a.daysPerMonth) *
            Math.max(1, a.quantity)) /
            1000,
          1,
        )}{" "}
        kWh/mês ·{" "}
        {formatBRL(
          ((a.watts *
            Math.min(24, a.hoursPerDay) *
            Math.min(31, a.daysPerMonth) *
            Math.max(1, a.quantity)) /
            1000) *
            tariff,
        )}
        /mês
      </p>
    </li>
  );
}

interface ApplianceSectionProps {
  appliances: ApplianceInput[];
  tariff: number;
  presetValue: string;
  onAdd: () => void;
  onAddPreset: (name: string) => void;
  onPatch: (id: string, patch: Partial<ApplianceInput>) => void;
  onRemove: (id: string) => void;
}

function ApplianceSection({
  appliances,
  tariff,
  presetValue,
  onAdd,
  onAddPreset,
  onPatch,
  onRemove,
}: ApplianceSectionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg text-foreground">Seus aparelhos</h2>
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          <Plus className="mr-1 h-4 w-4" /> Adicionar
        </Button>
      </div>

      <SelectField
        label="Adicionar aparelho pré-configurado"
        value={presetValue}
        onChange={(v) => {
          if (v) onAddPreset(v);
        }}
        options={[
          { value: "", label: "Escolher da lista..." },
          ...APPLIANCE_PRESETS.map((p) => ({
            value: p.name,
            label: `${p.name} (${p.watts.toLocaleString("pt-BR")} W)`,
          })),
        ]}
        hint="Adiciona uma linha com potência e uso típicos. Edite depois."
      />

      {appliances.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface p-6 text-center text-sm text-muted-foreground">
          Nenhum aparelho ainda. Adicione um pré-configurado ou clique em "Adicionar".
        </p>
      ) : null}

      <ul className="space-y-3">
        {appliances.map((a) => (
          <ApplianceRow
            key={a.id}
            appliance={a}
            tariff={tariff}
            onPatch={onPatch}
            onRemove={onRemove}
          />
        ))}
      </ul>
    </div>
  );
}

interface ElectricityResultsProps {
  result: ElectricityResult;
  tariff: number;
  shareText: string;
}

function ElectricityResults({ result, tariff, shareText }: ElectricityResultsProps) {
  return (
    <div className="space-y-3">
      <ResultSummaryCard
        title="Custo mensal estimado"
        value={formatBRL(result.totalCostPerMonth)}
        description={`${formatNumber(result.totalKwhPerMonth, 1)} kWh/mês`}
        tone="primary"
      />
      <div className="grid grid-cols-2 gap-3">
        <ResultSummaryCard title="Custo anual" value={formatBRL(result.totalCostPerYear)} />
        <ResultSummaryCard title="Tarifa usada" value={`${formatBRL(tariff)}/kWh`} />
      </div>
      <ResultSummaryCard
        title="Maior consumidor"
        value={result.topAppliance ? result.topAppliance.name : "—"}
        description={
          result.topAppliance
            ? `${result.topAppliance.sharePercent.toFixed(1).replace(".", ",")}% do consumo`
            : "Adicione aparelhos para ver"
        }
      />

      {result.highlights.length > 0 ? (
        <ul className="space-y-2 rounded-xl border border-border bg-surface p-4 text-sm text-foreground/85">
          {result.highlights.map((h) => (
            <li key={h}>• {h}</li>
          ))}
        </ul>
      ) : null}

      <WarningList warnings={result.warnings} />

      <div className="flex flex-wrap gap-2">
        <CopyResultButton text={shareText} />
        <ShareResultButton title={PAGE_TITLE} text={shareText} />
      </div>
    </div>
  );
}

interface ConsumptionTableProps {
  result: ElectricityResult;
  rows: BreakdownRow[];
  colorOf: (id: string) => string;
}

function ConsumptionTable({ result, rows, colorOf }: ConsumptionTableProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <SimpleBarChart rows={rows} title="Custo mensal por aparelho" />
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-primary">
              <TableIcon className="h-4 w-4" aria-hidden />
            </span>
            <p className="text-sm font-semibold text-foreground">Consumo e custo por aparelho</p>
          </div>
          <ScrollRegion
            labelledBy="appliance-cost-table-caption"
            className="focus-visible:-outline-offset-2"
          >
            <table className="w-full text-sm">
              <caption id="appliance-cost-table-caption" className="sr-only">
                Consumo e custo por aparelho
              </caption>
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Aparelho</th>
                  <th className="px-4 py-3 text-right font-medium">kWh/mês</th>
                  <th className="px-4 py-3 text-right font-medium">R$/mês</th>
                  <th className="px-4 py-3 text-right font-medium">%</th>
                </tr>
              </thead>
              <tbody>
                {result.appliances.map((a) => (
                  <tr
                    key={a.id}
                    className="border-b border-border/60 transition-colors last:border-0 odd:bg-muted/15 hover:bg-primary-soft/25"
                  >
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-2.5 text-foreground">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: colorOf(a.id) }}
                          aria-hidden
                        />
                        <span className="truncate">{a.name}</span>
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                      {formatNumber(a.kwhPerMonth, 1)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium tabular-nums">
                      {formatBRL(a.costPerMonth)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span className="inline-flex items-center justify-end gap-2">
                        <span className="hidden h-1.5 w-12 overflow-hidden rounded-full bg-muted sm:block">
                          <span
                            className="block h-full rounded-full"
                            style={{
                              width: `${Math.min(100, a.sharePercent)}%`,
                              backgroundColor: colorOf(a.id),
                            }}
                          />
                        </span>
                        <span className="w-12 text-right tabular-nums text-muted-foreground">
                          {a.sharePercent.toFixed(1).replace(".", ",")}%
                        </span>
                      </span>
                    </td>
                  </tr>
                ))}
                <tr className="border-t-2 border-border bg-primary-soft/40 font-semibold text-foreground">
                  <td className="px-4 py-3">Total</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatNumber(result.totalKwhPerMonth, 1)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatBRL(result.totalCostPerMonth)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">100%</td>
                </tr>
              </tbody>
            </table>
          </ScrollRegion>
        </div>
      </div>
    </section>
  );
}

export const Route = createFileRoute("/calculadora-conta-de-luz")({
  head: () => ({
    meta: [
      { title: `${SEARCH_TITLE} | Calcule Brasil` },
      { name: "description", content: SEARCH_DESCRIPTION },
      { property: "og:title", content: SEARCH_TITLE },
      { property: "og:description", content: SEARCH_DESCRIPTION },
      { property: "og:url", content: absoluteUrl(meta.path) },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: absoluteUrl(meta.path) }],
    scripts: calculatorStructuredData({
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      path: meta.path,
      applicationCategory: "UtilitiesApplication",
      faq: FAQ,
    }),
  }),
  component: ElectricityPage,
});

function ElectricityPage() {
  const [tariff, setTariff] = usePersistedState<number>(
    "calculadoras-brasil:conta-luz:tariff:v1",
    EXAMPLE_TARIFF,
  );
  // Null for a tariff saved before 2026-12-22, and for the example.
  const [tariffOrigin, setTariffOrigin] = usePersistedState<ValueOrigin | null>(
    "calculadoras-brasil:conta-luz:tariff-origin:v1",
    null,
  );
  const [appliances, setAppliances] = usePersistedState<ApplianceInput[]>(
    "calculadoras-brasil:conta-luz:appliances:v2",
    DEFAULT_APPLIANCES,
  );
  const [presetValue, setPresetValue] = useState<string>("");
  // Every persisted value restores in the same layout pass, so this flag covers them all.
  const [uf, setUf, isRestored] = usePersistedState("calculadoras-brasil:conta-luz:uf:v1", "SP");
  const [distributor, setDistributor] = usePersistedState(
    "calculadoras-brasil:conta-luz:distributor:v1",
    "",
  );
  const [distributors, setDistributors] = useState<EnergyDistributorOption[]>([]);
  const [isLoadingDistributors, setIsLoadingDistributors] = useState(false);
  const [distributorsError, setDistributorsError] = useState<string | null>(null);
  const [tariffState, setTariffState] = useState<PublicFieldState>(MANUAL_TARIFF);
  const [tariffLookup] = useState(createLatestLookup);

  const result = useMemo(
    () => calculateElectricityBill({ tariff, appliances }),
    [tariff, appliances],
  );

  function updateAppliance(id: string, patch: Partial<ApplianceInput>) {
    setAppliances((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }
  function removeAppliance(id: string) {
    setAppliances((prev) => prev.filter((a) => a.id !== id));
  }
  function addAppliance() {
    setAppliances((prev) => [
      ...prev,
      newAppliance({ name: "Novo aparelho", watts: 100, hoursPerDay: 1, daysPerMonth: 30 }),
    ]);
  }
  function addPreset(name: string) {
    const preset = APPLIANCE_PRESETS.find((p) => p.name === name);
    if (!preset) return;
    setAppliances((prev) => [...prev, newAppliance(preset)]);
    setPresetValue("");
  }
  function reset() {
    tariffLookup.cancel();
    setTariff(EXAMPLE_TARIFF);
    setTariffOrigin(null);
    setAppliances(DEFAULT_APPLIANCES.map((a) => ({ ...a, id: nextId() })));
    setUf("SP");
    setDistributor("");
    setTariffState(MANUAL_TARIFF);
  }

  function updateUf(value: string) {
    tariffLookup.cancel();
    setUf(value);
    setDistributor("");
    setTariffState(MANUAL_TARIFF);
  }

  function updateDistributor(value: string) {
    // Choosing the same one again asks for nothing new, and would replace a typed tariff.
    if (value === distributor) return;
    setDistributor(value);
    setTariffOrigin("public");
    void loadEnergyTariff(value);
  }

  function updateTariffManually(value: number) {
    tariffLookup.cancel();
    setTariff(value);
    setTariffOrigin("manual");
    setTariffState((prev) => ({ ...prev, isLoading: false, isManual: true, error: null }));
  }

  async function loadEnergyTariff(agent: string, isOpening = false) {
    setTariffState((prev) => ({ ...prev, isLoading: true, error: null }));

    const outcome = await tariffLookup.run(async (signal) => {
      const data = await getEnergyTariff(uf, agent, signal);
      // A tariff saved without its origin may be ANEEL's own from before the last readjustment.
      const isUnknown = isOpening && tariffOrigin === null && data.available;
      return { data, published: isUnknown ? await publishedTariffs(agent) : [] };
    });
    if (outcome.status === "cancelled") return;
    if (outcome.status === "failed") {
      setTariffState((prev) => ({
        ...prev,
        isLoading: false,
        isManual: true,
        error: "Não foi possível consultar a ANEEL agora.",
      }));
      return;
    }

    const { data, published } = outcome.data;
    if (!data.available) {
      setTariffState({
        isLoading: false,
        isManual: true,
        sourceName: data.source,
        sourceLastUpdated: data.lastUpdated,
        sourceUrl:
          "sourceUrl" in data && typeof data.sourceUrl === "string" ? data.sourceUrl : undefined,
        isStale: data.isStale ?? false,
        error: data.notes ?? data.error ?? "Tarifa pública indisponível.",
      });
      return;
    }

    const notTyped = [EXAMPLE_TARIFF, data.tariffKwh, ...published];
    if (isOpening && isTypedValue(tariffOrigin, tariff, notTyped)) {
      setTariffOrigin("manual");
      setTariffState(MANUAL_TARIFF);
      return;
    }

    setTariff(data.tariffKwh);
    setTariffOrigin("public");
    setDistributor(data.distributor);
    setTariffState({
      isLoading: false,
      isManual: false,
      sourceName: data.source,
      sourceLastUpdated: data.lastUpdated,
      sourceUrl: data.sourceUrl,
      isStale: data.isStale,
      error: null,
    });
  }

  useEffect(() => {
    // Before the restore, uf is the default and the list would be for a state the visitor never chose.
    if (!isRestored) return;
    const controller = new AbortController();
    setIsLoadingDistributors(true);
    setDistributorsError(null);
    getEnergyDistributors(uf, controller.signal)
      .then((data) => {
        setDistributors(data.available ? data.distributors : []);
        if (!data.available) setDistributorsError(DISTRIBUTORS_ERROR);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setDistributors([]);
        setDistributorsError(DISTRIBUTORS_ERROR);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingDistributors(false);
      });

    return () => controller.abort();
  }, [uf, isRestored]);

  useEffect(() => {
    // Only the opening of the page: a choice made on it looks up its own tariff.
    if (!isRestored) return;
    const isKept = tariffOrigin === "manual" && tariff > 0;
    if (distributor.trim() && !isKept) void loadEnergyTariff(distributor, true);
    return () => tariffLookup.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRestored]);

  const chartRows: BreakdownRow[] = result.appliances.map((a) => ({
    key: a.id,
    label: a.name,
    monthly: a.costPerMonth,
    annual: a.costPerYear,
  }));
  const applianceColors = useMemo(() => buildColorMap(chartRows), [chartRows]);
  const applianceColor = (id: string) => applianceColors[id] ?? "var(--color-border)";

  const shareText = `Minha conta de luz estimada é ${formatBRL(result.totalCostPerMonth)} por mês (${formatNumber(result.totalKwhPerMonth, 1)} kWh), considerando ${result.appliances.length} aparelho(s) e tarifa de ${formatBRL(tariff)}/kWh.`;

  const form = (
    <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
      <TariffSection
        uf={uf}
        distributor={distributor}
        distributors={distributors}
        isLoadingDistributors={isLoadingDistributors}
        distributorsError={distributorsError}
        tariff={tariff}
        tariffState={tariffState}
        onUfChange={updateUf}
        onDistributorChange={updateDistributor}
        onRefresh={() => loadEnergyTariff(distributor)}
        onTariffChange={updateTariffManually}
      />

      <ApplianceSection
        appliances={appliances}
        tariff={tariff}
        presetValue={presetValue}
        onAdd={addAppliance}
        onAddPreset={addPreset}
        onPatch={updateAppliance}
        onRemove={removeAppliance}
      />

      <DisclaimerBox>
        Os valores padrão são exemplos editáveis. O consumo real varia conforme modelo, eficiência
        energética, idade do aparelho e hábitos de uso. Use a etiqueta do produto para o número mais
        preciso de potência.
      </DisclaimerBox>

      <div className="flex flex-wrap gap-2">
        <ResetButton onReset={reset} />
      </div>
    </form>
  );

  return (
    <CalculatorLayout
      title="Calculadora de conta de luz por aparelho"
      description={PAGE_DESCRIPTION}
      form={form}
      result={<ElectricityResults result={result} tariff={tariff} shareText={shareText} />}
    >
      <ConsumptionTable result={result} rows={chartRows} colorOf={applianceColor} />

      <KwhPriceSection tariff={tariff} isBeforeTaxes={tariffOrigin === "public"} />

      <ApplianceTableSection />

      <ElectricityArticle />

      <div className="mx-auto max-w-6xl space-y-10 px-4 pb-16 sm:px-6">
        <FAQSection items={FAQ} />
        <RelatedCalculators
          slugs={["morar-sozinho", "custo-carro", "assinaturas", "custo-mudanca", "custo-pet"]}
        />
        <RelatedPosts slugs={relatedPostsFor("conta-de-luz")} />
      </div>
    </CalculatorLayout>
  );
}
