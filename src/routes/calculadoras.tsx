import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Zap, type LucideIcon } from "lucide-react";
import { keyTone } from "@/components/calculator/keyTone";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { Band } from "@/components/layout/Prose";
import { buttonVariants } from "@/components/ui/button";
import { calculatorGuide, type GuideExtraLink } from "@/data/calculator-guide";
import { calculators, getCalculator, type CalculatorMeta } from "@/data/calculators";
import { absoluteUrl } from "@/lib/site";

const TITLE = "Qual calculadora usar em cada situação | Calcule Brasil";
const DESCRIPTION =
  "Saindo de casa, avaliando uma proposta de emprego, trabalhando por conta própria ou cortando gastos: por qual calculadora começar e o que cada uma responde.";

export const Route = createFileRoute("/calculadoras")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: absoluteUrl("/calculadoras") },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/calculadoras") }],
  }),
  component: CalculatorGuidePage,
});

function CalculatorGuidePage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Calculadoras"
        title="Qual calculadora usar em cada situação"
        description={`As ${calculators.length} calculadoras do site, organizadas pela decisão que você está tomando, e não pelo assunto. Cada situação diz por onde começar e o que cada ferramenta responde.`}
        keys={
          <nav aria-label="Situações" className="contents">
            {calculatorGuide.map((situation) => (
              <a
                key={situation.id}
                href={`#${situation.id}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {situation.title}
              </a>
            ))}
          </nav>
        }
      />

      <div className="page pt-6 lg:pt-10">
        {calculatorGuide.map((situation) => (
          <section key={situation.id} id={situation.id} className="band first:border-t-0">
            <div>
              <h2>{situation.title}</h2>
              <p className="mt-3 max-w-[60ch] text-lcd-soft">{situation.intro}</p>
            </div>
            <div>
              <ol className="grid grid-cols-[minmax(0,1fr)] gap-5">
                {situation.steps.map((step, index) => {
                  const calculator = getCalculator(step.calculator);
                  if (!calculator) return null;
                  return (
                    <li key={step.calculator} className="guide-step">
                      {situation.steps.length > 1 ? (
                        <span className="figure guide-step-number" aria-hidden>
                          {index + 1}
                        </span>
                      ) : null}
                      <GuideKey
                        to={calculator.path}
                        icon={calculator.icon}
                        tone={keyTone(calculator)}
                        title={calculator.shortTitle}
                        why={step.why}
                      />
                    </li>
                  );
                })}
              </ol>
              {situation.extra ? (
                <div className="guide-step mt-5">
                  {situation.steps.length > 1 ? (
                    <span className="figure guide-step-number" aria-hidden>
                      +
                    </span>
                  ) : null}
                  <GuideKey
                    to={situation.extra.to}
                    icon={Zap}
                    title={situation.extra.title}
                    why={situation.extra.why}
                  />
                </div>
              ) : null}
            </div>
          </section>
        ))}

        <Band title="Antes de usar qualquer uma">
          <p>
            Todas as calculadoras rodam no seu navegador, sem cadastro, e partem de valores de
            exemplo que você deve trocar pelos seus. Onde existe dado público, como preço de
            combustível da ANP ou tarifa de energia da ANEEL, ele aparece como sugestão inicial, com
            a fonte e a data ao lado do campo.
          </p>
          <p>
            Nas calculadoras de imposto e contribuição, as alíquotas, faixas e tetos usados estão
            explicados na página de cada uma. Nas de custo do dia a dia, as premissas de cada
            estimativa estão na <Link to="/metodologia">metodologia</Link>. Em todos os casos, o
            resultado é uma estimativa educativa: não substitui a declaração oficial, o contracheque
            nem a orientação de um contador.
          </p>
        </Band>

        <Band title="Faltou alguma situação?">
          <p>Conte qual decisão você queria calcular e não encontrou aqui.</p>
          <Link to="/contato" className={buttonVariants()}>
            Enviar sugestão <ArrowRight aria-hidden />
          </Link>
        </Band>
      </div>
    </PageShell>
  );
}

function GuideKey({
  to,
  icon: Icon,
  tone,
  title,
  why,
}: {
  to: CalculatorMeta["path"] | GuideExtraLink["to"];
  icon: LucideIcon;
  tone?: string;
  title: string;
  why: string;
}) {
  return (
    <Link to={to} className={`key guide-key ${tone ?? ""}`}>
      <Icon aria-hidden />
      <span>
        <span className="block text-[1.12rem]">{title}</span>
        <span className="mt-1 block font-normal leading-snug text-lcd-soft">{why}</span>
      </span>
    </Link>
  );
}
