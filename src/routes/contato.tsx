import { createFileRoute, Link } from "@tanstack/react-router";
import { Handshake, Lightbulb, Mail, SearchCheck, ShieldCheck } from "lucide-react";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { Sheet } from "@/components/layout/Sheet";
import { buttonVariants } from "@/components/ui/button";
import { absoluteUrl } from "@/lib/site";

const EMAIL = "lucas.hdo@hotmail.com";

const topics = [
  {
    icon: Lightbulb,
    title: "Sugestões de calculadoras",
    description: "Conte qual ferramenta faria diferença no seu orçamento.",
    subject: "Sugestão de calculadora",
  },
  {
    icon: SearchCheck,
    title: "Correções e dados defasados",
    description: "Achou um erro de cálculo ou um valor desatualizado? Avise.",
    subject: "Correção no site",
  },
  {
    icon: Handshake,
    title: "Parcerias e divulgação",
    description: "Propostas de parceria de conteúdo ou divulgação.",
    subject: "Parceria",
  },
  {
    icon: ShieldCheck,
    title: "Privacidade (LGPD)",
    description: "Pedidos de acesso, correção ou exclusão de dados.",
    subject: "LGPD",
  },
];

const DESCRIPTION =
  "Sugestões, correções, parcerias e questões legais sobre o Calcule Brasil — fale com a gente por e-mail.";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato | Calcule Brasil" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Contato | Calcule Brasil" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: absoluteUrl("/contato") },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/contato") }],
  }),
  component: ContatoPage,
});

function ContatoPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Contato"
        title="Fale com a gente"
        description="Sugestões de novas calculadoras, correções, parcerias ou questões legais — todas as mensagens são lidas."
      >
        <Sheet>
          <div className="prose">
            <h2>E-mail de contato</h2>
            <p>
              É o canal oficial para qualquer assunto. Escreva quando quiser — respondemos por ordem
              de chegada.
            </p>
            <p>
              <a href={`mailto:${EMAIL}`} className={buttonVariants()}>
                <Mail aria-hidden />
                {EMAIL}
              </a>
            </p>
            <p className="text-muted-foreground">
              Resposta em até 5 dias úteis · LGPD tem prioridade conforme prazos legais.
            </p>
          </div>

          <ul className="mt-9 grid gap-x-4 gap-y-5 sm:grid-cols-2">
            {topics.map((topic) => {
              const Icon = topic.icon;
              return (
                <li key={topic.title} className="grid">
                  <a
                    href={`mailto:${EMAIL}?subject=${encodeURIComponent(topic.subject)}`}
                    className="key guide-key"
                  >
                    <Icon aria-hidden />
                    <span>
                      <span className="block">{topic.title}</span>
                      <span className="mt-1 block font-normal leading-snug text-lcd-soft">
                        {topic.description}
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="prose mt-10 border-t-2 border-dashed pt-7">
            <p>
              O Calcule Brasil é um projeto independente e informativo. Não prestamos aconselhamento
              financeiro, jurídico ou veterinário individual. Para entender como tratamos seus
              dados, leia a <Link to="/privacidade">política de privacidade</Link>.
            </p>
          </div>
        </Sheet>
      </PageHeader>
    </PageShell>
  );
}
