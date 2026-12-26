import { useEffect, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CalculatorKey } from "@/components/calculator/CalculatorKey";
import { keyTone } from "@/components/calculator/keyTone";
import { LcdValue } from "@/components/calculator/ResultDisplay";
import { Machine } from "@/components/layout/Machine";
import { PageShell } from "@/components/layout/PageShell";
import { buttonVariants } from "@/components/ui/button";
import type { CalculatorExample } from "@/data/calculator-examples";
import { currentDay } from "@/lib/brasilia-day";
import { payrollValuesOn } from "@/lib/calculators/payroll-values";
import { calculators, getCalculator, type CalculatorMeta } from "@/data/calculators";
import { absoluteUrl } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Calcule Brasil | Decisões do dia a dia" },
      {
        name: "description",
        content:
          "Calculadoras gratuitas para custos do dia a dia, salário líquido, CLT vs PJ, IRPF e INSS no Brasil, com fórmulas e premissas abertas.",
      },
      { property: "og:title", content: "Calcule Brasil | Decisões do dia a dia" },
      {
        property: "og:description",
        content:
          "Quanto custa ter carro, morar sozinho ou adotar um pet, e quanto sobra do salário depois de INSS e imposto de renda.",
      },
      { property: "og:url", content: absoluteUrl("/") },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/") }],
  }),
  // Imported here so that neither the twelve calculators nor the guide's texts are in the page's
  // own code: the prerendered page carries only what they produced. A visitor who opens the page
  // directly gets that too, so its examples change over with the build of dated-values.yml and not
  // at midnight.
  loader: async () => {
    const [{ calculatorExamples }, { calculatorGuide }] = await Promise.all([
      import("@/data/calculator-examples"),
      import("@/data/calculator-guide"),
    ]);
    return {
      examples: calculatorExamples(payrollValuesOn(currentDay())),
      situations: calculatorGuide.map(({ id, title, steps }) => ({
        id,
        title,
        slugs: steps.map((step) => step.calculator),
      })),
    };
  },
  component: Home,
});

const isCalculator = (calculator?: CalculatorMeta): calculator is CalculatorMeta =>
  calculator !== undefined;

const DEMO_KEYS = ["salario-liquido", "conta-de-luz", "custo-carro"];
const DEMO_STEP_MS = 1200;

/**
 * On arrival three keys press themselves, so a visitor on a phone, who has no pointer to hover
 * with, sees that a key changes the display. It ends within five seconds, and at the first touch.
 */
function useKeyDemo(show: (calculator: CalculatorMeta) => void) {
  const [pressed, setPressed] = useState<string>();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const demo = DEMO_KEYS.map(getCalculator).filter(isCalculator);
    const timers = demo.flatMap((calculator, i) => {
      const at = DEMO_STEP_MS * (i + 1);
      return [
        setTimeout(() => {
          setPressed(calculator.slug);
          show(calculator);
        }, at),
        setTimeout(() => setPressed(undefined), at + 260),
      ];
    });
    const stop = () => {
      timers.forEach(clearTimeout);
      setPressed(undefined);
    };
    const takeover = ["pointerdown", "pointermove", "keydown", "wheel"] as const;
    takeover.forEach((type) => addEventListener(type, stop, { once: true, passive: true }));
    return () => {
      timers.forEach(clearTimeout);
      takeover.forEach((type) => removeEventListener(type, stop));
    };
  }, [show]);

  return pressed;
}

/** The home page is the machine: one key for each calculator, and the display runs their examples. */
function HomeMachine({ examples }: { examples: Record<string, CalculatorExample> }) {
  const [shown, setShown] = useState(calculators[0]);
  const pressed = useKeyDemo(setShown);
  const example = examples[shown.slug];

  return (
    <Machine plate="Calcule Brasil" className="home-machine">
      <div className="lcd home-display">
        <h1>
          Quanto isso <span>realmente</span> custa por mês?
        </h1>
        <div key={shown.slug} className="home-example">
          <p className="font-semibold">Exemplo: {shown.shortTitle}</p>
          <LcdValue value={example.value} />
          <p className="lcd-soft">{example.unit}, com os valores de exemplo</p>
          <dl className="lcd-rule home-example-lines">
            {example.lines.map((line) => (
              <div key={line.label}>
                <dt>{line.label}</dt>
                <dd className="figure">{line.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <section id="calculadoras" aria-labelledby="calculadoras-titulo">
        <div className="home-keys-head">
          <h2 id="calculadoras-titulo">Escolha uma calculadora</h2>
          <p>
            <span className="swatch bg-[var(--cream)]" aria-hidden /> O que você gasta
          </p>
          <p>
            <span className="swatch bg-[var(--mint)]" aria-hidden /> O que sobra do salário
          </p>
        </div>
        <ul className="tool-keys">
          {calculators.map((c) => {
            const Icon = c.icon;
            const show = () => setShown(c);
            return (
              <li key={c.slug}>
                <Link
                  to={c.path}
                  className={`key tool-key ${keyTone(c)} ${pressed === c.slug ? "is-pressed" : ""}`}
                  onPointerEnter={show}
                  onPointerDown={show}
                  onFocus={show}
                >
                  <Icon aria-hidden />
                  <span>
                    <h3>{c.shortTitle}</h3>
                    <small>{c.tagline}</small>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <p className="home-note">
        Valores ilustrativos. Cada campo é ajustável com os seus números reais.
      </p>
    </Machine>
  );
}

function Fact({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="flex flex-col items-start gap-2">
      <h3>{title}</h3>
      {children}
    </li>
  );
}

function Home() {
  const { examples, situations } = Route.useLoaderData();
  return (
    <PageShell>
      <div className="page pt-1">
        <HomeMachine examples={examples} />

        <section className="grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-6 py-11 lg:grid-cols-[7fr_5fr] lg:py-16">
          <div>
            <p className="max-w-[46ch] text-[1.2rem] leading-snug lg:text-[1.38rem]">
              Estime custos reais antes de decidir: trocar de carro, morar sozinho, ligar o
              ar-condicionado, assinar mais um streaming, mudar de bairro ou adotar um pet.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-4">
              <Link to="/calculadoras" className={buttonVariants()}>
                Ver calculadoras <ArrowRight aria-hidden />
              </Link>
              <Link to="/metodologia" className={buttonVariants({ variant: "outline" })}>
                Como calculamos
              </Link>
              <p className="font-medium">Gratuito • Sem cadastro</p>
            </div>
          </div>
          <p className="max-w-[52ch] text-muted-foreground">
            {calculators.length} ferramentas para os custos da casa, do carro e do pet, e para o que
            sobra do salário depois de INSS e imposto de renda. Não sabe por qual começar?{" "}
            <Link to="/calculadoras" className="link text-foreground">
              Veja qual usar em cada situação
            </Link>
            .
          </p>
        </section>

        <section aria-labelledby="qual-tecla" className="pb-14 lg:pb-20">
          <h2 id="qual-tecla">Qual tecla apertar primeiro?</h2>
          <p className="mb-6 mt-2.5 text-muted-foreground">
            Depende do que você está decidindo. Faça as contas nesta ordem.
          </p>
          <ul className="border-b-2 border-dashed">
            {situations.map((situation) => (
              <li
                key={situation.id}
                className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-3 border-t-2 border-dashed py-5 lg:grid-cols-[5fr_8fr]"
              >
                <h3>{situation.title}</h3>
                <ol className="chain">
                  {situation.slugs
                    .map(getCalculator)
                    .filter(isCalculator)
                    .map((calculator) => (
                      <li key={calculator.slug}>
                        <CalculatorKey calculator={calculator} />
                      </li>
                    ))}
                </ol>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="auditar" className="pb-14 lg:pb-20">
          <h2 id="auditar">Estimativas que você pode auditar</h2>
          <p className="mt-2.5 text-muted-foreground">
            Sem caixa-preta: cada número tem fórmula, fonte e premissa abertas.
          </p>
          <ul className="mt-8 grid gap-x-12 gap-y-9 lg:grid-cols-3">
            <Fact title="Como as estimativas funcionam">
              <p className="text-muted-foreground">
                Cada ferramenta explicita fórmulas, premissas e limitações. Os resultados são
                educativos e devem ser ajustados com os valores reais do seu orçamento.
              </p>
              <Link to="/metodologia" className="link link-alone">
                Consultar metodologia
              </Link>
            </Fact>
            <Fact title="Fontes públicas verificáveis">
              <p className="text-muted-foreground">
                Quando disponível, usamos dados oficiais da ANP e da ANEEL apenas para sugerir
                valores iniciais. A fonte, o período e a atualização aparecem junto ao campo.
              </p>
              <Link to="/metodologia" hash="fontes" className="link link-alone">
                Ver fontes e limitações
              </Link>
            </Fact>
            <Fact title="Privacidade por padrão">
              <p className="text-muted-foreground">
                Os números digitados são processados no navegador. Consultas públicas enviam somente
                os filtros necessários, como UF e tipo de dado.
              </p>
              <Link to="/privacidade" className="link link-alone">
                Ler política de privacidade
              </Link>
            </Fact>
          </ul>
        </section>

        <section className="band">
          <h2>Quem faz o Calcule Brasil</h2>
          <div className="prose">
            <p>
              O Calcule Brasil é um projeto independente, criado e mantido por Lucas Henrique Diniz
              Ostroski, desenvolvedor full-stack. Não é banco, corretora nem escritório de
              contabilidade: não vende produto financeiro e não indica investimento. O que o site
              oferece são as contas, feitas com regras e dados públicos, para que você chegue à sua
              decisão com os números na mão.
            </p>
            <p>
              Cada calculadora mostra o que considera e o que deixa de fora. Quando uma regra muda,
              como o salário mínimo todo janeiro, a calculadora e os textos que dependem dela são
              revisados juntos. <Link to="/sobre">Conheça o projeto</Link>.
            </p>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
