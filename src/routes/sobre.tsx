import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { Sheet } from "@/components/layout/Sheet";
import { buttonVariants } from "@/components/ui/button";
import { absoluteUrl } from "@/lib/site";

const promises = [
  {
    title: "Gratuito e sem cadastro",
    description: "Todas as calculadoras são abertas, sem login e sem coleta de dados pessoais.",
  },
  {
    title: "Sempre uma estimativa",
    description: "Tratamos cada resultado como ponto de partida — nunca como verdade absoluta.",
  },
  {
    title: "Metodologia aberta",
    description: "Explicamos as fórmulas e premissas por trás de cada número.",
  },
  {
    title: "Linguagem direta",
    description: "Conteúdo em português do Brasil, sem jargão financeiro desnecessário.",
  },
];

const notDoing = [
  "Não vendemos produtos financeiros nem indicamos investimentos.",
  "Não prometemos economia garantida.",
  "Não substituímos consulta a contador, advogado, médico ou veterinário.",
];

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre | Calcule Brasil" },
      {
        name: "description",
        content:
          "Conheça o Calcule Brasil: um hub independente de calculadoras para decisões cotidianas de orçamento no Brasil.",
      },
      { property: "og:title", content: "Sobre | Calcule Brasil" },
      {
        property: "og:description",
        content: "Hub independente de calculadoras para o dia a dia brasileiro.",
      },
      { property: "og:url", content: absoluteUrl("/sobre") },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/sobre") }],
  }),
  component: SobrePage,
});

function SobrePage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Sobre"
        title="Quem somos"
        description="Um projeto independente focado em ajudar brasileiros a tomar decisões financeiras do dia a dia com mais clareza."
      >
        <Sheet>
          <div className="prose">
            <h2>Por que existimos</h2>
            <p>
              O <strong>Calcule Brasil</strong> nasceu da percepção de que muita gente toma decisões
              importantes — trocar de carro, sair da casa dos pais, adotar um pet, contratar mais um
              streaming — sem fazer a conta completa. O resultado costuma ser o mesmo: o orçamento
              aperta no terceiro mês.
            </p>

            <h2>Nossa proposta</h2>
            <p>
              Oferecer calculadoras enxutas, em português do Brasil, que considerem os custos reais
              do contexto brasileiro — IPVA, tarifas de concessionária, hábitos alimentares, preços
              de mercado e por aí vai.
            </p>

            <h2>O que prometemos</h2>
            <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {promises.map((item) => (
                <div key={item.title}>
                  <dt className="font-semibold">{item.title}</dt>
                  <dd className="mt-1 text-muted-foreground">{item.description}</dd>
                </div>
              ))}
            </dl>

            <h2>O que não fazemos</h2>
            <ul>
              {notDoing.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>

            <h2>Quem criou isso</h2>
            <p>
              <strong>Lucas Henrique Diniz Ostroski</strong> — desenvolvedor full-stack com
              interesse em finanças pessoais e educação financeira. Criou o Calcule Brasil para
              ajudar brasileiros a tomar decisões informadas sobre custos do dia a dia.
            </p>
            <p>
              Outros projetos do autor e formas de contato estão no portfólio em{" "}
              <a href="https://lucashdo.com/" target="_blank" rel="noopener noreferrer">
                lucashdo.com
              </a>
              .
            </p>
            <div className="flex flex-wrap gap-x-3 gap-y-4">
              <a
                href="https://www.linkedin.com/in/lucas-diniz-ostroski/"
                target="_blank"
                rel="noopener noreferrer"
                className="key"
              >
                LinkedIn
              </a>
              <a
                href="https://github.com/LucasHenriqueDiniz/calculadoras-brasil"
                target="_blank"
                rel="noopener noreferrer"
                className="key"
              >
                GitHub
              </a>
            </div>

            {/* How the content is made. Google's guidance asks for this disclosure where readers
                would wonder; the owner chose to make it in slice 6 of
                docs/plans/adsense-reapplication. */}
            <h2>Como o conteúdo é feito</h2>
            <p>
              O código das calculadoras e os textos do site são escritos com a ajuda de inteligência
              artificial, o Claude, da Anthropic, e revisados por Lucas antes de ir ao ar.
            </p>
            <p>
              As regras de cada cálculo vêm de fontes oficiais ou primárias sempre que elas existem,
              citadas na própria página: leis no Planalto, tabelas da Receita Federal, dados da ANP,
              da ANEEL e de outros órgãos. Cada fórmula tem testes automáticos com casos conferidos
              à mão, e as tabelas das páginas são calculadas pela própria calculadora, não
              digitadas.
            </p>
            <p>
              Quando um erro é encontrado, ele é corrigido, e a data de revisão mostrada no topo de
              cada calculadora muda.
            </p>

            <h2>Como nos sustentamos</h2>
            <p>
              O projeto pretende ser sustentado por publicidade discreta, sem comprometer a leitura
              nem o uso das calculadoras. Enquanto isso, é mantido de forma independente.
            </p>

            <h2>Quer entender as contas?</h2>
            <p>Veja exatamente como cada estimativa é calculada.</p>
            <p>
              <Link to="/metodologia" className={buttonVariants()}>
                Ver metodologia <ArrowRight aria-hidden />
              </Link>
            </p>
          </div>
        </Sheet>
      </PageHeader>
    </PageShell>
  );
}
