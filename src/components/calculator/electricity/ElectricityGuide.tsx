import { useState, type ReactNode } from "react";
import { Check, ChevronDown, Minus, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  AnswerKey,
  Ask,
  AskMove,
  AskResult,
  NumberStep,
  SeeTapeKey,
} from "@/components/calculator/guide/Ask";
import { Finder } from "@/components/calculator/guide/Finder";
import type { Guide } from "@/components/calculator/guide/useGuide";
import { APPLIANCE_DEFAULTS } from "@/data/calculator-defaults";
import { distributorName, distributorOption } from "@/data/distributor-names";
import {
  EXAMPLE_TARIFF,
  calculateElectricityBill,
  type ApplianceInput,
  type ElectricityResult,
} from "@/lib/calculators/electricityBill";
import { formatBRL, formatNumber, formatPlain } from "@/lib/format";
import { BRAZILIAN_STATES } from "@/lib/public-data/states";
import type { EnergyDistributorOption } from "@/lib/public-data/types";
import { ApplianceDrawing } from "./ApplianceDrawing";
import { billInWords } from "./billInWords";
import { ELECTRICITY_STEPS, type ElectricityStep } from "./electricitySteps";
import {
  HOME_APPLIANCES,
  homeApplianceOf,
  isUseOf,
  modelPatch,
  useInWords,
  type HomeAppliance,
} from "./homeAppliances";
import { kwh } from "./typicalUse";

const NEXT_KEY: Partial<Record<ElectricityStep, string>> = {
  state: "Próximo: estado",
  appliances: "Próximo: aparelhos",
  done: "Ver o resultado",
};

/** The appliances shown before "Mostrar mais". */
const USUAL_COUNT = 12;
/** Past this many names, a list to pick from is faster than keys to look through. */
const MAX_DISTRIBUTOR_KEYS = 5;

const EXAMPLE = calculateElectricityBill({
  tariff: EXAMPLE_TARIFF,
  appliances: APPLIANCE_DEFAULTS.map((appliance) => ({ ...appliance, id: appliance.name })),
});

/** Marks what the step on the display asks for: the amount, or the company that sends the bill. */
export function BillFinder({ step }: { step: ElectricityStep }) {
  const isAmount = step === "bill";
  return (
    <Finder
      title="Onde achar na conta de luz"
      document="Conta de luz"
      rows={[
        { label: "Distribuidora", value: "Nome da empresa", isMarked: !isAmount },
        { label: "Consumo do mês", value: kwh(EXAMPLE.totalKwhPerMonth) },
        { label: "Total a pagar", value: formatBRL(EXAMPLE.totalCostPerMonth), isMarked: isAmount },
      ]}
    />
  );
}

interface ElectricityGuideProps {
  guide: Guide<ElectricityStep>;
  bill: number;
  onBillChange: (value: number) => void;
  uf: string;
  onUfChange: (uf: string) => void;
  distributor: string;
  distributors: EnergyDistributorOption[];
  isLoadingDistributors: boolean;
  onDistributorChange: (agent: string) => void;
  onDistributorUnknown: () => void;
  tariff: number;
  isBeforeTaxes: boolean;
  onTariffChange: (value: number) => void;
  /** The visitor's list. Empty while the page only has its example. */
  appliances: ApplianceInput[];
  onToggle: (appliance: HomeAppliance) => void;
  onPatch: (id: string, patch: Partial<ApplianceInput>) => void;
  onRemove: (id: string) => void;
  result: ElectricityResult;
  onOpenFields: () => void;
  onRestart: () => void;
}

export function ElectricityGuide(props: ElectricityGuideProps) {
  const { guide, bill, tariff, isBeforeTaxes, appliances, result, uf, distributor } = props;
  const { step, go, complete } = guide;
  // The open row, and the order the rows had when it opened: they come largest first, and one that
  // moved while its keys are being pressed would slip from under the finger.
  const [opened, setOpen] = useState<{ id: string; order: string[] } | null>(null);
  const open = appliances.some(({ id }) => id === opened?.id) ? opened : null;
  const [wattsRow, setWattsRow] = useState<string | null>(null);
  const [consumption, setConsumption] = useState(0);

  const placeOf = (question: (typeof ELECTRICITY_STEPS)[number]) =>
    `Passo ${ELECTRICITY_STEPS.indexOf(question) + 1} de ${ELECTRICITY_STEPS.length}`;
  const nextKey = (question: ElectricityStep) => NEXT_KEY[guide.after(question)];
  const total =
    appliances.length > 0 ? (
      <AskResult label="Custo mensal estimado" value={formatBRL(result.totalCostPerMonth)} />
    ) : (
      <ExampleAnswer />
    );
  const edited = appliances.find(({ id }) => id === wattsRow);

  if (step === "state") {
    return <StateStep {...props} place={placeOf("state")} nextKey={nextKey("state")} />;
  }
  if (step === "distributor") {
    return <DistributorStep {...props} place={placeOf("state")} nextKey={nextKey("state")} />;
  }
  if (step === "appliances") {
    return (
      <AppliancesStep
        appliances={appliances}
        onToggle={props.onToggle}
        place={placeOf("appliances")}
        answer={total}
        onNext={() => complete("appliances")}
        onBack={() => go("state")}
      />
    );
  }
  if (step === "watts" && edited) {
    return (
      <NumberStep
        key={edited.id}
        title={`${edited.name}: potência`}
        help="Já preenchemos com o valor típico. O do seu aparelho está na etiqueta."
        suffix="W"
        value={edited.watts}
        onChange={(watts) => props.onPatch(edited.id, { watts })}
        answer={total}
        nextLabel="Pronto"
        onNext={() => go("done")}
        onBack={() => go("done")}
      />
    );
  }
  if (step === "tariff") {
    return (
      <NumberStep
        key={step}
        title="Tarifa em R$/kWh"
        help={
          isBeforeTaxes
            ? "Já preenchemos com a da ANEEL, sem impostos. Na sua conta ela é maior."
            : "O preço de cada kWh, com os impostos."
        }
        prefix="R$"
        suffix="por kWh"
        value={tariff}
        onChange={props.onTariffChange}
        answer={total}
        nextLabel="Pronto"
        onNext={() => go("more")}
        onBack={() => go("more")}
      />
    );
  }
  if (step === "consumption") {
    const ownTariff = consumption > 0 ? Number((bill / consumption).toFixed(5)) : 0;
    return (
      <NumberStep
        key={step}
        title="Consumo da última conta"
        help={`Quantos kWh vieram na conta de ${formatBRL(bill)}. Com isso a tarifa sai igual à sua, já com impostos.`}
        suffix="kWh"
        value={consumption}
        onChange={setConsumption}
        answer={
          ownTariff > 0 ? (
            <AskResult label="Sua tarifa por kWh" value={formatBRL(ownTariff)} />
          ) : null
        }
        isRequired
        nextLabel="Usar esta tarifa"
        onNext={() => {
          props.onTariffChange(ownTariff);
          go("more");
        }}
        onBack={() => go("more")}
      />
    );
  }
  if (step === "more") {
    return (
      <Ask title="Conta e tarifa" help="Toque no que quiser mudar." answer={total}>
        <AnswerKey
          label="Valor da última conta"
          value={bill > 0 ? formatBRL(bill) : "Não informado"}
          onChange={() => go("bill")}
        />
        <AnswerKey
          label="Estado e distribuidora"
          value={[
            BRAZILIAN_STATES.find(({ value }) => value === uf)?.label,
            distributor ? distributorName(distributor) : null,
          ]
            .filter(Boolean)
            .join(", ")}
          onChange={() => go("state")}
        />
        <AnswerKey
          label={isBeforeTaxes ? "Tarifa da ANEEL, sem impostos" : "Tarifa, com impostos"}
          value={`${formatBRL(tariff)} por kWh`}
          onChange={() => go("tariff")}
        />
        {bill > 0 ? (
          <AnswerKey
            label="Acertar a tarifa pela minha conta"
            value="Digitar o consumo em kWh"
            onChange={() => go("consumption")}
          />
        ) : null}
        <button type="button" className="key" onClick={props.onOpenFields}>
          Ver todos os campos
        </button>
        <AskMove onNext={() => go("done")} label="Ver o resultado" />
      </Ask>
    );
  }
  if (step === "done" || step === "watts") {
    const rows = result.appliances
      .flatMap((cost) => {
        const row = appliances.find(({ id }) => id === cost.id);
        return row ? [{ row, cost }] : [];
      })
      .sort((a, b) =>
        open
          ? open.order.indexOf(a.row.id) - open.order.indexOf(b.row.id)
          : b.cost.costPerMonth - a.cost.costPerMonth,
      );
    const comparison = billInWords({ total: result.totalCostPerMonth, bill, isBeforeTaxes });
    return (
      <Ask
        title="Custo mensal estimado"
        answer={
          <AskResult value={formatBRL(result.totalCostPerMonth)}>
            {result.topAppliance ? (
              <p>
                {formatNumber(result.totalKwhPerMonth, 1)} kWh/mês. O que mais gasta:{" "}
                <b>{result.topAppliance.name}</b>.
              </p>
            ) : null}
            {comparison ? <p>{comparison}</p> : null}
          </AskResult>
        }
      >
        <p className="ask-keys-title">
          {rows.length > 0 ? "Toque no aparelho para acertar o uso" : "Nenhum aparelho na lista"}
        </p>
        <ul className="appliance-rows">
          {rows.map(({ row, cost }) => (
            <ApplianceKeyRow
              key={row.id}
              row={row}
              cost={cost.costPerMonth}
              isOpen={open?.id === row.id}
              onToggle={() =>
                setOpen(
                  open?.id === row.id ? null : { id: row.id, order: rows.map((it) => it.row.id) },
                )
              }
              onPatch={(patch) => props.onPatch(row.id, patch)}
              onRemove={() => props.onRemove(row.id)}
              onEditWatts={() => {
                setWattsRow(row.id);
                go("watts");
              }}
            />
          ))}
        </ul>
        <button type="button" className="key key-mint" onClick={() => go("appliances")}>
          <Plus aria-hidden /> Marcar outros aparelhos
        </button>
        <AnswerKey
          label="Conta e tarifa"
          value={`${formatBRL(tariff)} por kWh`}
          onChange={() => go("more")}
        />
        <SeeTapeKey />
        <button type="button" className="key" onClick={props.onRestart}>
          <RotateCcw aria-hidden /> Começar de novo
        </button>
      </Ask>
    );
  }
  return (
    <NumberStep
      key="bill"
      place={placeOf("bill")}
      title="Valor da última conta"
      help="Quanto veio na última conta de luz, em reais. Se não lembrar, pode pular."
      prefix="R$"
      value={bill}
      onChange={props.onBillChange}
      answer={total}
      nextLabel={bill > 0 ? nextKey("bill") : "Pular esta parte"}
      onNext={() => complete("bill")}
    />
  );
}

/** Until an appliance is chosen, the only figure on the display, and it says whose it is. */
function ExampleAnswer() {
  return (
    <p className="ask-example">
      <b>Exemplo:</b> uma casa com {EXAMPLE.appliances.length} tipos de aparelho gasta{" "}
      {formatBRL(EXAMPLE.totalCostPerMonth)} por mês.
    </p>
  );
}

type PlaceProps = { place: string; nextKey?: string };

function StateStep({
  guide,
  uf,
  onUfChange,
  distributor,
  distributors,
  isLoadingDistributors,
  onDistributorChange,
  place,
  nextKey,
}: ElectricityGuideProps & PlaceProps) {
  // The page opens on São Paulo, which nobody chose.
  const [hasChosen, setHasChosen] = useState(guide.isAnswered("state") || distributor !== "");
  const isOneAhead = !isLoadingDistributors && distributors.length === 1;
  const hasList = isLoadingDistributors || distributors.length > 1;

  function next() {
    if (hasList) return guide.go("distributor");
    if (isOneAhead) onDistributorChange(distributors[0].distributor);
    guide.complete("state");
  }

  return (
    <Ask place={place} title="Estado" help="Onde fica a casa. É para buscar a tarifa na ANEEL.">
      <select
        aria-label="Estado"
        className="field-select ask-select"
        value={hasChosen ? uf : ""}
        onChange={(event) => {
          setHasChosen(true);
          onUfChange(event.target.value);
        }}
      >
        {hasChosen ? null : (
          <option value="" disabled>
            Toque para escolher
          </option>
        )}
        {BRAZILIAN_STATES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <AskMove
        onBack={() => guide.go("bill")}
        onNext={next}
        isDisabled={!hasChosen}
        label={hasChosen && hasList ? "Próximo: distribuidora" : nextKey}
      />
    </Ask>
  );
}

function DistributorStep({
  guide,
  uf,
  distributor,
  distributors,
  isLoadingDistributors,
  onDistributorChange,
  onDistributorUnknown,
  place,
  nextKey,
}: ElectricityGuideProps & PlaceProps) {
  const options = distributors.map(distributorOption);
  const state = BRAZILIAN_STATES.find(({ value }) => value === uf)?.label;
  const back = () => guide.go("state");

  function choose(agent: string) {
    onDistributorChange(agent);
    guide.complete("state");
  }
  function skip() {
    onDistributorUnknown();
    guide.complete("state");
  }

  if (isLoadingDistributors) {
    return (
      <Ask place={place} title="Distribuidora" help={`Buscando as de ${state} na ANEEL.`}>
        <div className="ask-wait" role="status" aria-label="Buscando a lista" />
        <AskMove onBack={back} />
      </Ask>
    );
  }
  if (options.length === 0) {
    return (
      <Ask
        place={place}
        title="Distribuidora"
        help={`A lista da ANEEL não abriu agora. Seguimos com a tarifa de exemplo, ${formatBRL(EXAMPLE_TARIFF)} por kWh.`}
      >
        <AskMove onBack={back} onNext={skip} label={nextKey} />
      </Ask>
    );
  }
  return (
    <Ask
      place={place}
      title="Distribuidora"
      help="A empresa que manda a conta. O nome vem no alto da fatura."
    >
      {options.length <= MAX_DISTRIBUTOR_KEYS ? (
        options.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className="key"
            aria-pressed={value === distributor}
            onClick={() => choose(value)}
          >
            {label}
          </button>
        ))
      ) : (
        <select
          aria-label="Distribuidora"
          className="field-select ask-select"
          value={distributor}
          onChange={(event) => onDistributorChange(event.target.value)}
        >
          <option value="" disabled>
            Toque para escolher
          </option>
          {options.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      )}
      <button type="button" className="key" onClick={skip}>
        Não sei
      </button>
      <AskMove
        onBack={back}
        onNext={distributor ? () => guide.complete("state") : undefined}
        label={nextKey}
      />
    </Ask>
  );
}

interface AppliancesStepProps {
  appliances: ApplianceInput[];
  onToggle: (appliance: HomeAppliance) => void;
  place: string;
  answer: ReactNode;
  onNext: () => void;
  onBack: () => void;
}

function AppliancesStep({
  appliances,
  onToggle,
  place,
  answer,
  onNext,
  onBack,
}: AppliancesStepProps) {
  const chosen = new Set(appliances.map((row) => homeApplianceOf(row)?.id));
  const [isAll, setIsAll] = useState(
    HOME_APPLIANCES.slice(USUAL_COUNT).some(({ id }) => chosen.has(id)),
  );
  const shown = isAll ? HOME_APPLIANCES : HOME_APPLIANCES.slice(0, USUAL_COUNT);

  return (
    <Ask
      place={place}
      title="Aparelhos"
      help="Toque nos que você tem em casa. O tempo de uso você acerta depois."
      answer={answer}
    >
      <div className="appliance-tiles" role="group" aria-label="Aparelhos">
        {shown.map((appliance) => {
          const isChosen = chosen.has(appliance.id);
          return (
            <button
              key={appliance.id}
              type="button"
              className="key appliance-tile"
              aria-pressed={isChosen}
              onClick={() => onToggle(appliance)}
            >
              <ApplianceDrawing id={appliance.id} />
              <span>{appliance.name}</span>
              {isChosen ? <Check className="appliance-tile-check" aria-hidden /> : null}
            </button>
          );
        })}
      </div>
      {isAll ? null : (
        <button type="button" className="key" onClick={() => setIsAll(true)}>
          <Plus aria-hidden /> Mostrar mais aparelhos
        </button>
      )}
      <AskMove
        onBack={onBack}
        onNext={onNext}
        isDisabled={appliances.length === 0}
        label="Ver o resultado"
      />
    </Ask>
  );
}

interface ApplianceKeyRowProps {
  row: ApplianceInput;
  cost: number;
  isOpen: boolean;
  onToggle: () => void;
  onPatch: (patch: Partial<ApplianceInput>) => void;
  onRemove: () => void;
  onEditWatts: () => void;
}

/** One appliance on one line. What can be changed about it opens under the line. */
function ApplianceKeyRow({
  row,
  cost,
  isOpen,
  onToggle,
  onPatch,
  onRemove,
  onEditWatts,
}: ApplianceKeyRowProps) {
  const appliance = homeApplianceOf(row);
  const uses = appliance?.uses ?? [];
  const models = appliance?.presets ?? [];
  const isCounted = uses.some(({ quantity }) => quantity !== undefined);

  return (
    <li>
      <button type="button" className="key answer-key" aria-expanded={isOpen} onClick={onToggle}>
        <ApplianceDrawing id={appliance?.id ?? ""} />
        <span>
          <span>{row.name}</span>
          <b>{formatBRL(cost)}</b>
          <small>{useInWords(row)}</small>
        </span>
        <ChevronDown aria-hidden />
      </button>
      {isOpen ? (
        <div className="appliance-panel">
          {models.length > 1 ? (
            <div className="ask-pair" role="group" aria-label="Modelo">
              {models.map((model) => (
                <button
                  key={model.name}
                  type="button"
                  className="key"
                  aria-pressed={model.name === row.name}
                  onClick={() => onPatch(modelPatch(model.name))}
                >
                  {model.label}
                </button>
              ))}
            </div>
          ) : null}
          {uses.length > 0 ? (
            <>
              <p>{appliance?.useQuestion}</p>
              <div className="ask-pair" role="group" aria-label={appliance?.useQuestion}>
                {uses.map((use) => (
                  <button
                    key={use.label}
                    type="button"
                    className="key"
                    aria-pressed={isUseOf(use, row)}
                    onClick={() =>
                      onPatch({
                        hoursPerDay: use.hoursPerDay,
                        daysPerMonth: use.daysPerMonth,
                        quantity: use.quantity ?? row.quantity,
                      })
                    }
                  >
                    {use.label}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {isCounted ? null : (
            <div className="appliance-count">
              <p>Quantidade</p>
              <button
                type="button"
                className="key"
                aria-label={`Diminuir: ${row.name}`}
                disabled={row.quantity <= 1}
                onClick={() => onPatch({ quantity: row.quantity - 1 })}
              >
                <Minus aria-hidden />
              </button>
              <output className="figure">{row.quantity}</output>
              <button
                type="button"
                className="key"
                aria-label={`Aumentar: ${row.name}`}
                onClick={() => onPatch({ quantity: row.quantity + 1 })}
              >
                <Plus aria-hidden />
              </button>
            </div>
          )}
          <button type="button" className="key" onClick={onEditWatts}>
            <Pencil aria-hidden /> Potência: {formatPlain(row.watts)} W
          </button>
          <div className="ask-pair">
            <button type="button" className="key" onClick={onRemove}>
              <Trash2 aria-hidden /> Tirar
            </button>
            <button type="button" className="key key-sun" onClick={onToggle}>
              <Check aria-hidden /> Pronto
            </button>
          </div>
        </div>
      ) : null}
    </li>
  );
}
