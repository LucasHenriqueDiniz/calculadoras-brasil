import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useId, useMemo, useState } from "react";
import { ChevronDown, Plus, RefreshCw, Trash2 } from "lucide-react";
import { FormEnd, FormSection } from "@/components/calculator/CalculatorLayout";
import { SearchableSelectField } from "@/components/calculator/SearchableSelectField";
import { CurrencyInput, NumberInput, SelectField, TextField } from "@/components/calculator/fields";
import { GuidedLayout } from "@/components/calculator/guide/GuidedLayout";
import { FIELDS_ID, useFieldsFold } from "@/components/calculator/guide/useFieldsFold";
import { useGuide } from "@/components/calculator/guide/useGuide";
import { CompositionChart, DisclaimerBox } from "@/components/calculator/results";
import { ResultTape } from "@/components/calculator/ResultTape";
import { FAQSection } from "@/components/calculator/FAQSection";
import { ElectricityArticle } from "@/components/calculator/electricity/ElectricityArticle";
import { ApplianceDrawing } from "@/components/calculator/electricity/ApplianceDrawing";
import { BillFinder, ElectricityGuide } from "@/components/calculator/electricity/ElectricityGuide";
import {
  ELECTRICITY_STEPS,
  type ElectricityStep,
} from "@/components/calculator/electricity/electricitySteps";
import { tariffInWords } from "@/components/calculator/electricity/billInWords";
import {
  homeApplianceOf,
  typicalRow,
  type HomeAppliance,
} from "@/components/calculator/electricity/homeAppliances";
import { ApplianceTableSection } from "@/components/calculator/electricity/ApplianceTableSection";
import { KwhPriceSection } from "@/components/calculator/electricity/KwhPriceSection";
import { FAQ } from "@/components/calculator/electricity/faq";
import { RelatedCalculators } from "@/components/calculator/RelatedCalculators";
import { RelatedPosts } from "@/components/calculator/RelatedPosts";
import { PublicDataField } from "@/components/public-data/PublicDataField";
import { Button } from "@/components/ui/button";
import { APPLIANCE_DEFAULTS } from "@/data/calculator-defaults";
import { getCalculator, relatedPostsFor } from "@/data/calculators";
import { distributorOption } from "@/data/distributor-names";
import { distributorPageByAgent } from "@/data/distributor-pages";
import { buildColorMap, type BreakdownRow } from "@/lib/chart-colors";
import { formatBRL, formatNumber, formatPlain } from "@/lib/format";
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
function newAppliance(
  source: Omit<ApplianceInput, "id" | "quantity"> & { quantity?: number },
): ApplianceInput {
  return { quantity: 1, ...source, id: nextId() };
}

/** The list the page opens with, whatever ids its rows were given. */
function isExampleList(appliances: readonly ApplianceInput[]): boolean {
  return (
    appliances.length === APPLIANCE_DEFAULTS.length &&
    APPLIANCE_DEFAULTS.every((example, i) =>
      (Object.keys(example) as (keyof typeof example)[]).every(
        (field) => appliances[i][field] === example[field],
      ),
    )
  );
}

const DEFAULT_APPLIANCES: ApplianceInput[] = APPLIANCE_DEFAULTS.map((appliance) => ({
  id: nextId(),
  ...appliance,
}));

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
  bill: number;
  onBillChange: (value: number) => void;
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
  bill,
  onBillChange,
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
      <p className="sm:col-span-2">
        {distributorPageByAgent(distributor) ? (
          <>
            <Link
              to="/tarifa-de-energia/$slug"
              params={{ slug: distributorPageByAgent(distributor)?.slug ?? "" }}
              className="link link-alone"
            >
              Histórico da tarifa da {distributorPageByAgent(distributor)?.name}
            </Link>{" "}
            ·{" "}
          </>
        ) : null}
        <Link to="/tarifa-de-energia" className="link link-alone">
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
          <RefreshCw className={tariffState.isLoading ? "animate-spin" : undefined} aria-hidden />
          Atualizar tarifa da ANEEL
        </Button>
      </div>
      <div className="sm:col-span-2">
        <PublicDataField
          label="Tarifa em R$/kWh"
          prefix="R$"
          suffix="por kWh"
          value={tariff}
          onManualChange={onTariffChange}
          {...tariffState}
          helperText="Prefira o valor total da sua fatura, já com impostos e bandeira."
        />
      </div>
      <CurrencyInput
        label="Valor da última conta (opcional)"
        value={bill}
        onChange={onBillChange}
        hint="Serve para comparar com a soma dos aparelhos."
      />
    </FormSection>
  );
}

interface ApplianceRowProps {
  appliance: ApplianceInput;
  tariff: number;
  isOpen: boolean;
  onToggle: (isOpen: boolean) => void;
  onPatch: (id: string, patch: Partial<ApplianceInput>) => void;
  onRemove: (id: string) => void;
}

/** One line that says what the appliance costs. Its fields open under it. */
function ApplianceRow({
  appliance: a,
  tariff,
  isOpen,
  onToggle,
  onPatch,
  onRemove,
}: ApplianceRowProps) {
  // The appliance id carries a timestamp and differs between server and client, so the DOM id
  // comes from useId, which both renders derive from the row's position in the tree.
  const nameId = useId();
  const kwhPerMonth =
    (a.watts *
      Math.min(24, a.hoursPerDay) *
      Math.min(31, a.daysPerMonth) *
      Math.max(1, a.quantity)) /
    1000;
  return (
    <li>
      <details
        className="appliance-fold"
        open={isOpen}
        onToggle={(event) => onToggle(event.currentTarget.open)}
      >
        <summary className="key answer-key">
          <ApplianceDrawing id={homeApplianceOf(a)?.id ?? ""} />
          <span>
            <span>{a.name}</span>
            <b>
              {formatBRL(kwhPerMonth * tariff)}
              <wbr />
              /mês
            </b>
            <small>
              {formatPlain(a.watts)} W, {formatPlain(a.hoursPerDay)} h/dia, {a.daysPerMonth}{" "}
              dias/mês{a.quantity > 1 ? `, ${a.quantity} aparelhos` : null}
            </small>
          </span>
          <ChevronDown aria-hidden />
        </summary>
        <div className="appliance-fold-body">
          <div className="flex items-end gap-3">
            <div className="min-w-0 flex-1">
              <TextField
                id={nameId}
                label="Nome do aparelho"
                value={a.name}
                onChange={(name) => onPatch(a.id, { name })}
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onRemove(a.id)}
              aria-label={`Remover ${a.name}`}
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
          <div className="form-fields form-fields-small">
            <NumberInput
              label="Potência"
              displayLabel={`${a.name}: potência`}
              value={a.watts}
              onChange={(v) => onPatch(a.id, { watts: v })}
              suffix="W"
              step={10}
            />
            <NumberInput
              label="Horas/dia"
              displayLabel={`${a.name}: horas/dia`}
              value={a.hoursPerDay}
              onChange={(v) => onPatch(a.id, { hoursPerDay: v })}
              step={0.25}
              max={24}
            />
            <NumberInput
              label="Dias/mês"
              displayLabel={`${a.name}: dias/mês`}
              value={a.daysPerMonth}
              onChange={(v) => onPatch(a.id, { daysPerMonth: v })}
              max={31}
            />
            <NumberInput
              label="Quantidade"
              displayLabel={`${a.name}: quantidade`}
              value={a.quantity}
              onChange={(v) => onPatch(a.id, { quantity: Math.max(1, Math.floor(v)) })}
              min={1}
            />
          </div>
          <p className="mt-4 text-muted-foreground">
            Consumo: {formatNumber(kwhPerMonth, 1)} kWh/mês · {formatBRL(kwhPerMonth * tariff)}/mês
          </p>
        </div>
      </details>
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
  const [openId, setOpenId] = useState<string | null>(null);
  const count = appliances.length;
  const [lastCount, setLastCount] = useState(count);
  // A row added here opens, since what it needs is to be filled in.
  if (count !== lastCount) {
    setLastCount(count);
    if (count === lastCount + 1) setOpenId(appliances[count - 1].id);
  }

  return (
    <div className="form-section">
      <h2 className="text-[1.5rem]">Seus aparelhos</h2>
      <div className="mt-5 max-w-[30rem]">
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
      </div>

      {appliances.length === 0 ? (
        <p className="note mt-6">
          Nenhum aparelho ainda. Adicione um pré-configurado ou clique em "Adicionar".
        </p>
      ) : null}

      <ul className="appliance-rows mt-8">
        {appliances.map((a) => (
          <ApplianceRow
            key={a.id}
            appliance={a}
            tariff={tariff}
            isOpen={openId === a.id}
            onToggle={(isOpen) => setOpenId((now) => (isOpen ? a.id : now === a.id ? null : now))}
            onPatch={onPatch}
            onRemove={onRemove}
          />
        ))}
      </ul>
      <Button type="button" variant="outline" className="mt-6" onClick={onAdd}>
        <Plus aria-hidden /> Adicionar
      </Button>
    </div>
  );
}

interface ElectricityTapeProps {
  result: ElectricityResult;
  tariff: number;
  /** Where the tariff came from, and whether the taxes are in it. */
  tariffNote: string;
  bill: number;
  shareText: string;
  isFresh: boolean;
}

function ElectricityTape({
  result,
  tariff,
  tariffNote,
  bill,
  shareText,
  isFresh,
}: ElectricityTapeProps) {
  return (
    <ResultTape
      isFresh={isFresh}
      sections={[
        {
          title: "Sua conta de luz",
          rows: [
            { label: "Tarifa usada", value: `${formatBRL(tariff)}/kWh`, subtext: tariffNote },
            ...(bill > 0 ? [{ label: "Sua última conta", value: formatBRL(bill) }] : []),
            {
              label: "Maior consumidor",
              value: result.topAppliance ? result.topAppliance.name : "—",
              subtext: result.topAppliance
                ? `${result.topAppliance.sharePercent.toFixed(1).replace(".", ",")}% do consumo`
                : "Adicione aparelhos para ver",
            },
            { label: "Custo anual", value: formatBRL(result.totalCostPerYear) },
            {
              label: "Custo mensal estimado",
              value: formatBRL(result.totalCostPerMonth),
              subtext: `${formatNumber(result.totalKwhPerMonth, 1)} kWh/mês`,
              isFinal: true,
            },
          ],
        },
      ]}
      warnings={result.warnings}
      copyText={shareText}
      share={{ title: PAGE_TITLE, text: shareText }}
    >
      {result.highlights.length > 0 ? (
        <ul className="grid list-disc gap-2 pl-5">
          {result.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      ) : null}
    </ResultTape>
  );
}

interface ConsumptionTableProps {
  result: ElectricityResult;
  colorOf: (id: string) => string;
}

function ConsumptionTable({ result, colorOf }: ConsumptionTableProps) {
  return (
    <div>
      <p className="mb-4 text-[1.12rem] font-bold">Consumo e custo por aparelho</p>
      <ScrollRegion labelledBy="appliance-cost-table-caption">
        <table>
          <caption id="appliance-cost-table-caption" className="sr-only">
            Consumo e custo por aparelho
          </caption>
          <thead>
            <tr>
              <th scope="col">Aparelho</th>
              <th scope="col" className="text-right">
                kWh/mês
              </th>
              <th scope="col" className="text-right">
                R$/mês
              </th>
              <th scope="col" className="text-right">
                %
              </th>
            </tr>
          </thead>
          <tbody>
            {result.appliances.map((a) => (
              <tr key={a.id}>
                <th scope="row">
                  <span className="flex items-center gap-2.5">
                    <span
                      className="swatch"
                      style={{ backgroundColor: colorOf(a.id) }}
                      aria-hidden
                    />
                    {a.name}
                  </span>
                </th>
                <td className="text-right">{formatNumber(a.kwhPerMonth, 1)}</td>
                <td className="text-right font-semibold">{formatBRL(a.costPerMonth)}</td>
                <td className="text-right">{a.sharePercent.toFixed(1).replace(".", ",")}%</td>
              </tr>
            ))}
            <tr data-total>
              <th scope="row">Total</th>
              <td className="text-right">{formatNumber(result.totalKwhPerMonth, 1)}</td>
              <td className="text-right">{formatBRL(result.totalCostPerMonth)}</td>
              <td className="text-right">100%</td>
            </tr>
          </tbody>
        </table>
      </ScrollRegion>
    </div>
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
  const [bill, setBill] = usePersistedState("calculadoras-brasil:conta-luz:bill:v1", 0);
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
  // The tariff on the page while the one of a distributor just chosen has not come, or never came.
  const [keptTariff, setKeptTariff] = useState<{ isBeforeTaxes: boolean } | null>(null);
  const isBeforeTaxes =
    tariff !== EXAMPLE_TARIFF && (keptTariff?.isBeforeTaxes ?? tariffOrigin === "public");

  const result = useMemo(
    () => calculateElectricityBill({ tariff, appliances }),
    [tariff, appliances],
  );

  const guide = useGuide<ElectricityStep>("calculadoras-brasil:conta-luz:passos:v1", {
    order: ELECTRICITY_STEPS,
    end: "done",
    hasSavedNumbers: !isExampleList(appliances),
  });
  const fields = useFieldsFold();
  const [hasChosen, setHasChosen] = useState(false);
  // The list is the visitor's once they touch it, even if it ends up as the example's.
  const isOwn = hasChosen || guide.isAnswered("appliances") || !isExampleList(appliances);

  function toggleAppliance(appliance: HomeAppliance) {
    const list = isOwn ? appliances : [];
    const others = list.filter((row) => homeApplianceOf(row)?.id !== appliance.id);
    setHasChosen(true);
    setAppliances(
      others.length < list.length ? others : [...list, newAppliance(typicalRow(appliance))],
    );
  }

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
    setKeptTariff(null);
    setAppliances(DEFAULT_APPLIANCES.map((a) => ({ ...a, id: nextId() })));
    setUf("SP");
    setDistributor("");
    setTariffState(MANUAL_TARIFF);
    setBill(0);
    setHasChosen(false);
    guide.restart();
  }

  /** Nobody knows the distributor, so the tariff of the last one does not apply either. */
  function forgetDistributor() {
    tariffLookup.cancel();
    setDistributor("");
    setTariffState(MANUAL_TARIFF);
    if (tariffOrigin !== "public") return;
    setTariff(EXAMPLE_TARIFF);
    setTariffOrigin(null);
    setKeptTariff(null);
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
    setKeptTariff({ isBeforeTaxes });
    setTariffOrigin("public");
    void loadEnergyTariff(value);
  }

  function updateTariffManually(value: number) {
    tariffLookup.cancel();
    setTariff(value);
    setTariffOrigin("manual");
    setKeptTariff(null);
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
    setKeptTariff(null);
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

  const tariffNote = tariffInWords({
    tariff,
    isBeforeTaxes,
    distributor,
    isLoading: tariffState.isLoading,
    isMissing: keptTariff !== null && Boolean(tariffState.error),
  });

  return (
    <GuidedLayout
      title="Calculadora de conta de luz por aparelho"
      description={PAGE_DESCRIPTION}
      guide={
        <ElectricityGuide
          guide={guide}
          bill={bill}
          onBillChange={setBill}
          uf={uf}
          onUfChange={updateUf}
          distributor={distributor}
          distributors={distributors}
          isLoadingDistributors={isLoadingDistributors}
          onDistributorChange={updateDistributor}
          onDistributorUnknown={forgetDistributor}
          tariff={tariff}
          isBeforeTaxes={isBeforeTaxes}
          onTariffChange={updateTariffManually}
          appliances={isOwn ? appliances : []}
          onToggle={toggleAppliance}
          onPatch={updateAppliance}
          onRemove={removeAppliance}
          result={result}
          onOpenFields={() => fields.openAt(FIELDS_ID)}
          onRestart={reset}
        />
      }
      moves={guide.moves}
      fields={fields}
      finder={<BillFinder step={guide.step} />}
      isTapeOut={fields.isOpen || (isOwn && guide.step !== "bill")}
      tapeSummary={isOwn ? "Ver a conta inteira" : "Ver o exemplo de uma casa"}
      result={{
        title: isOwn ? "Custo mensal estimado" : "Exemplo: custo mensal estimado",
        value: formatBRL(result.totalCostPerMonth),
        description: `${formatNumber(result.totalKwhPerMonth, 1)} kWh/mês`,
      }}
      form={
        <>
          <TariffSection
            bill={bill}
            onBillChange={setBill}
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
          <FormEnd onReset={reset}>
            <DisclaimerBox>
              Os valores padrão são exemplos editáveis. O consumo real varia conforme modelo,
              eficiência energética, idade do aparelho e hábitos de uso. Use a etiqueta do produto
              para o número mais preciso de potência.
            </DisclaimerBox>
          </FormEnd>
        </>
      }
      tape={
        <ElectricityTape
          result={result}
          tariff={tariff}
          tariffNote={tariffNote}
          bill={bill}
          shareText={shareText}
          isFresh={guide.moves > 0}
        />
      }
      side={
        <>
          <CompositionChart rows={chartRows} title="Custo mensal por aparelho" />
          <ConsumptionTable result={result} colorOf={applianceColor} />
        </>
      }
    >
      <KwhPriceSection tariff={tariff} isBeforeTaxes={tariffOrigin === "public"} />

      <ApplianceTableSection />

      <ElectricityArticle />

      <FAQSection items={FAQ} />
      <RelatedCalculators
        slugs={["morar-sozinho", "custo-carro", "assinaturas", "custo-mudanca", "custo-pet"]}
      />
      <RelatedPosts slugs={relatedPostsFor("conta-de-luz")} />
    </GuidedLayout>
  );
}
