import { useId, useState, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { ScrollRegion } from "@/components/layout/ScrollRegion";
import { buildColorMap, type BreakdownRow } from "@/lib/chart-colors";
import { formatBRL, formatPercent } from "@/lib/format";
import { HundredSquares, type Part } from "./HundredSquares";

interface BreakdownTableProps {
  rows: BreakdownRow[];
  caption: string;
  /** Paid once, as a move is: one column of amounts, and no month to multiply into a year. */
  isOneOff?: boolean;
}

export function BreakdownTable({ rows, caption, isOneOff = false }: BreakdownTableProps) {
  const captionId = useId();
  const total = rows.reduce((s, r) => s + r.monthly, 0);
  const colorMap = buildColorMap(rows);
  return (
    <ScrollRegion labelledBy={captionId}>
      <table>
        <caption id={captionId} className="sr-only">
          {caption}
        </caption>
        <thead>
          <tr>
            <th scope="col">Categoria</th>
            <th scope="col" className="text-right">
              {isOneOff ? "Valor" : "Mensal"}
            </th>
            {isOneOff ? null : (
              <th scope="col" className="text-right">
                Anual
              </th>
            )}
            <th scope="col" className="text-right">
              %
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <th scope="row">
                <span className="flex items-center gap-2.5">
                  <span
                    className="swatch"
                    style={{
                      backgroundColor: r.monthly > 0 ? colorMap[r.key] : "var(--color-border)",
                    }}
                    aria-hidden
                  />
                  {r.label}
                </span>
              </th>
              <td className="text-right font-semibold">{formatBRL(r.monthly)}</td>
              {isOneOff ? null : <td className="text-right">{formatBRL(r.annual)}</td>}
              <td className="text-right">
                {formatPercent(total > 0 ? (r.monthly / total) * 100 : 0)}
              </td>
            </tr>
          ))}
          <tr data-total>
            <th scope="row">Total</th>
            <td className="text-right">{formatBRL(total)}</td>
            {isOneOff ? null : <td className="text-right">{formatBRL(total * 12)}</td>}
            <td className="text-right">100%</td>
          </tr>
        </tbody>
      </table>
    </ScrollRegion>
  );
}

/** The parts the chart names. The smaller ones become "Outros", so every part can be told apart. */
const MAX_PARTS = 6;

interface CompositionChartProps {
  rows: BreakdownRow[];
  title: string;
  /** Paid once, so the total is not a month's. */
  isOneOff?: boolean;
}

/** Each square is one percent of the total. */
export function CompositionChart({ rows, title, isOneOff = false }: CompositionChartProps) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const total = rows.reduce((s, r) => s + r.monthly, 0);
  const filtered = rows.filter((r) => r.monthly > 0).sort((a, b) => b.monthly - a.monthly);
  const colorMap = buildColorMap(rows);

  const rest = filtered.slice(MAX_PARTS);
  const parts: Part[] = filtered.slice(0, MAX_PARTS).map((r) => ({
    key: r.key,
    label: r.label,
    value: r.monthly,
    color: colorMap[r.key],
  }));
  if (rest.length > 0) {
    parts.push({
      key: "__outros__",
      label: "Outros",
      value: rest.reduce((s, r) => s + r.monthly, 0),
      color: "var(--color-chart-8)",
    });
  }
  const active = parts.find((part) => part.key === activeKey);
  const share = (value: number) => formatPercent(total > 0 ? (value / total) * 100 : 0);

  return (
    <div className="chart">
      <p className="text-[1.12rem] font-bold leading-tight">{title}</p>
      {filtered.length === 0 ? (
        <p className="mt-3 text-muted-foreground">Sem valores para exibir.</p>
      ) : (
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-center gap-x-9 gap-y-4 sm:grid-cols-2">
          <div>
            <HundredSquares
              parts={parts}
              label="Gráfico de distribuição do custo por categoria"
              activeKey={activeKey}
              onActivate={setActiveKey}
            />
            <p className="chart-total">
              <span className="min-w-0 max-w-full truncate font-medium">
                {active?.label ?? (isOneOff ? "Total" : "Total/mês")}
              </span>
              <span className="figure shrink-0 font-semibold">
                {formatBRL(active?.value ?? total)}
                {active ? ` · ${share(active.value)}` : null}
              </span>
            </p>
          </div>
          <ul className="chart-legend" aria-label={title}>
            {parts.map((part) => (
              <li key={part.key}>
                <button
                  type="button"
                  data-on={part.key === activeKey || undefined}
                  onMouseEnter={() => setActiveKey(part.key)}
                  onMouseLeave={() => setActiveKey(null)}
                  onFocus={() => setActiveKey(part.key)}
                  onBlur={() => setActiveKey(null)}
                >
                  <span className="swatch" style={{ backgroundColor: part.color }} aria-hidden />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{part.label}</span>
                  <span className="figure text-right text-base">
                    <span className="block font-semibold">{formatBRL(part.value)}</span>
                    <span className="block text-muted-foreground">{share(part.value)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="chart-hint mt-3 border-t-2 border-dashed pt-3 text-base text-muted-foreground">
        Passe o mouse sobre o gráfico ou a legenda para destacar cada categoria.
      </p>
    </div>
  );
}

export function DisclaimerBox({ children }: { children: ReactNode }) {
  return <div className="note">{children}</div>;
}

export function WarningList({ warnings }: { warnings: string[] }) {
  if (warnings.length === 0) return null;
  return (
    <ul className="grid gap-3 text-destructive">
      {warnings.map((w) => (
        <li key={w} className="flex items-start gap-2.5 font-medium leading-snug">
          <AlertTriangle className="mt-0.5 size-[1.15em] shrink-0" aria-hidden />
          <span>{w}</span>
        </li>
      ))}
    </ul>
  );
}

/** Under a table that marks the row closest to what the visitor typed. */
export function YourRowNote() {
  return (
    <p className="flex items-start gap-2.5 text-muted-foreground">
      <span className="swatch mt-[0.3em] bg-[var(--sun)]" aria-hidden />A linha amarela é a mais
      próxima do valor que você digitou.
    </p>
  );
}
