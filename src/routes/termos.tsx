import { createFileRoute } from "@tanstack/react-router";
import {
  DocumentPage,
  DocumentSection,
  type DocumentSectionMeta,
} from "@/components/content/DocumentPage";
import { absoluteUrl } from "@/lib/site";

const sections: DocumentSectionMeta[] = [
  { id: "natureza", label: "Natureza do serviço", title: "1. Natureza do serviço" },
  {
    id: "aconselhamento",
    label: "Sem aconselhamento",
    title: "2. Sem aconselhamento profissional",
  },
  {
    id: "responsabilidade",
    label: "Responsabilidade",
    title: "3. Responsabilidade pelo uso",
  },
  {
    id: "propriedade",
    label: "Propriedade intelectual",
    title: "4. Propriedade intelectual",
  },
  {
    id: "mudancas",
    label: "Mudanças no serviço",
    title: "5. Mudanças no serviço",
  },
  { id: "foro", label: "Foro", title: "6. Foro" },
];

const DESCRIPTION =
  "Termos de uso do Calcule Brasil: conteúdo informativo, sem aconselhamento profissional, sem garantia de resultados.";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de Uso | Calcule Brasil" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Termos de Uso | Calcule Brasil" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: absoluteUrl("/termos") },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/termos") }],
  }),
  component: TermosPage,
});

function TermosPage() {
  return (
    <DocumentPage
      eyebrow="Termos"
      title="Termos de Uso"
      description="Regras de uso e limites de responsabilidade do conteúdo deste site."
      sections={sections}
      indexLabel="Índice dos termos"
    >
      <DocumentSection section={sections[0]}>
        <p>
          O Calcule Brasil disponibiliza calculadoras e conteúdos educacionais para apoiar decisões
          pessoais sobre orçamento. As ferramentas são oferecidas &ldquo;como estão&rdquo;, sem
          garantia de exatidão para o seu caso específico.
        </p>
      </DocumentSection>

      <DocumentSection section={sections[1]}>
        <p>
          Nada neste site constitui aconselhamento financeiro, contábil, jurídico, médico ou
          veterinário. Para decisões com impacto relevante, consulte um profissional qualificado.
        </p>
      </DocumentSection>

      <DocumentSection section={sections[2]}>
        <p>
          Você é responsável pelas decisões tomadas a partir das estimativas geradas. Não nos
          responsabilizamos por prejuízos decorrentes do uso ou da impossibilidade de uso das
          calculadoras.
        </p>
      </DocumentSection>

      <DocumentSection section={sections[3]}>
        <p>
          Os textos, marcas e elementos visuais do site pertencem ao Calcule Brasil, salvo quando
          indicado. É permitido compartilhar links para as páginas. Reproduções integrais dependem
          de autorização.
        </p>
      </DocumentSection>

      <DocumentSection section={sections[4]}>
        <p>
          Podemos alterar, suspender ou descontinuar funcionalidades a qualquer momento, com ou sem
          aviso prévio.
        </p>
      </DocumentSection>

      <DocumentSection section={sections[5]}>
        <p>
          Eventuais litígios serão regidos pela legislação brasileira, no foro do domicílio do
          usuário consumidor.
        </p>
      </DocumentSection>
    </DocumentPage>
  );
}
