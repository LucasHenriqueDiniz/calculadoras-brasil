import { MAX_DEDUCTION_EDUCATION_ANNUAL } from "./calculators/irpf-constants";
import { formatBRL } from "./format";

/** The Receita's own answers on the 2026 return, which the tax articles cite. */
export const RECEITA_FAQ_2026 =
  "https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/dirpf/p-r-irpf-2026-v1-00-2026-04-23.pdf";

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: "guia" | "dica" | "educacao" | "noticia" | "analise";
  /**
   * Slug of the calculator this post explains. The blog index groups posts by
   * it, which is what tells a reader why the post exists.
   */
  calculator: string;
  imageUrl: string;
  imageAlt: string;
  author: string;
  publishedAt: string;
  readingTime: number;
  keywords: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export const blogPosts: Record<string, BlogPost> = {
  "como-economizar-conta-de-luz": {
    slug: "como-economizar-conta-de-luz",
    title: "Como economizar na conta de luz",
    description:
      "10 dicas práticas para reduzir sua conta de luz. Descubra quais aparelhos consomem mais e quanto custa cada um.",
    category: "dica",
    calculator: "conta-de-luz",
    imageUrl: "/blog/economia-luz.jpg",
    imageAlt: "Dicas para economizar energia",
    author: "Calcule Brasil",
    publishedAt: "2026-06-25",
    readingTime: 6,
    keywords: [
      "como economizar conta de luz",
      "aparelhos que consomem mais energia",
      "dicas de economia de energia",
    ],
    faqs: [
      {
        question: "Quais aparelhos mais consomem energia em casa?",
        answer:
          "Chuveiro elétrico, ar-condicionado, geladeira e máquina de lavar roupa costumam liderar o consumo. O chuveiro sozinho pode representar 20-30% da conta em residências sem aquecimento a gás.",
      },
      {
        question: "Trocar lâmpadas por LED realmente compensa?",
        answer:
          "Sim. Uma lâmpada LED consome até 80% menos energia que uma incandescente e dura muito mais. O investimento se paga em poucos meses, especialmente em cômodos usados várias horas por dia.",
      },
      {
        question: "Vale a pena trocar o chuveiro para o modo verão/inverno?",
        answer:
          "Sim, sempre que a temperatura da água permitir. A resistência no modo verão consome bem menos potência. Ajustar isso no dia a dia é uma das formas mais simples de reduzir a conta.",
      },
      {
        question: "Ar-condicionado ligado a noite toda pesa muito na conta?",
        answer:
          "Pesa bastante, principalmente em aparelhos antigos e sem inversor. Usar o timer, manter a temperatura em 23-24°C e vedar portas/janelas reduz o consumo sem perder o conforto.",
      },
      {
        question: "Como saber quanto cada aparelho consome?",
        answer:
          "Multiplique a potência do aparelho (em watts, geralmente na etiqueta) pelo tempo de uso diário e pela tarifa da sua distribuidora. Nossa calculadora de conta de luz faz essa conta automaticamente para vários aparelhos ao mesmo tempo.",
      },
      {
        question: "Bandeira tarifária vermelha aumenta muito a conta?",
        answer:
          "Sim, a bandeira vermelha patamar 2 pode adicionar mais de R$ 9 a cada 100 kWh consumidos. Acompanhar a bandeira do mês ajuda a entender variações na conta mesmo sem mudar o consumo.",
      },
    ],
  },

  "custo-pet-anual": {
    slug: "custo-pet-anual",
    title: "Quanto custa cuidar de um pet por ano",
    description:
      "Guia completo de custos com pets. Ração, veterinário, higiene, vacinas e seguro. Descubra o custo anual real de adotar.",
    category: "guia",
    calculator: "custo-pet",
    imageUrl: "/blog/custo-pet.jpg",
    imageAlt: "Custo anual de cuidar de um pet",
    author: "Calcule Brasil",
    publishedAt: "2026-06-25",
    readingTime: 7,
    keywords: ["custo pet anual", "quanto custa ter um cachorro", "custos com gato"],
    faqs: [
      {
        question: "Quanto custa ter um cachorro por ano?",
        answer:
          "Em média, entre R$ 3.000 e R$ 8.000 por ano considerando ração, vacinas, banho e tosa, vermífugo e uma reserva para imprevistos veterinários. Raças grandes e de pelo longo custam mais.",
      },
      {
        question: "Gato é mais barato que cachorro?",
        answer:
          "Geralmente sim, pois gatos comem menos ração, não precisam de passeios com profissional e costumam gerar menos gastos com adestramento. Ainda assim, vacinas e castração pesam igual no orçamento.",
      },
      {
        question: "Quais são os custos veterinários mais comuns?",
        answer:
          "Consultas de rotina, vacinas anuais, vermifugação, castração e exames preventivos. Um plano de saúde pet ou uma reserva de emergência de R$ 1.500 a R$ 2.000 evita sustos com cirurgias ou internações.",
      },
      {
        question: "Vale a pena contratar plano de saúde para pet?",
        answer:
          "Vale a pena principalmente para raças com predisposição a problemas de saúde ou para donos que preferem parcelar o custo mensalmente em vez de arcar com um valor alto de uma vez em emergências.",
      },
      {
        question: "Quanto gastar em ração faz diferença no orçamento?",
        answer:
          "Sim, e bastante. Rações premium custam 2 a 3 vezes mais que rações econômicas, mas rendem mais e geram menos problemas de saúde a longo prazo — o que também reduz gastos veterinários.",
      },
      {
        question: "Como estimar o custo real antes de adotar um pet?",
        answer:
          "Some ração mensal, higiene, uma reserva mensal para saúde e custos únicos (castração, vacinas iniciais, microchipagem). Nossa calculadora de custo de pet organiza esses valores e mostra o gasto mensal e anual esperado.",
      },
    ],
  },

  "deducoes-irpf-esqueca": {
    slug: "deducoes-irpf-esqueca",
    title: "Deduções IRPF que Você Esquece de Descontar",
    description:
      "Descubra deduções IRPF que muitos brasileiros esquecem: educação, saúde, previdência, dependentes e recibos que reduzem imposto legalmente.",
    category: "guia",
    calculator: "irpf-2026",
    imageUrl: "/blog/deducoes-irpf.jpg",
    imageAlt: "Deduções do IRPF organizadas por categoria",
    author: "Calcule Brasil",
    publishedAt: "2026-07-01",
    readingTime: 8,
    keywords: [
      "deduções IRPF",
      "descontar imposto de renda",
      "despesas dedutíveis IRPF",
      "pagar menos imposto",
    ],
    faqs: [
      {
        question: "Quais são as deduções de IRPF mais esquecidas?",
        answer:
          "Curso técnico e pós-graduação, consultas com dentista e oftalmologista, aparelho ortodôntico, sessões de psicólogo ou psiquiatra e contribuições à previdência complementar (PGBL) costumam ficar de fora por desconhecimento.",
      },
      {
        question: "Despesas com saúde têm limite de dedução?",
        answer:
          "Não há teto para as despesas que a lei aceita: médicos, dentistas, psicólogos, fisioterapeutas, hospitais, exames, plano de saúde, aparelhos ortopédicos e próteses ortopédicas e dentárias. Remédio comprado em farmácia, vacina, óculos e lentes de contato não são dedutíveis.",
      },
      {
        question: "Cursos online e idiomas contam como dedução de educação?",
        answer: `Idiomas, não. A Receita também não aceita preparatórios para concurso ou vestibular, música e esporte. São dedutíveis educação infantil, ensino fundamental e médio, curso técnico, graduação e pós-graduação, até ${formatBRL(MAX_DEDUCTION_EDUCATION_ANNUAL)} por pessoa no ano.`,
      },
      {
        question: "Preciso guardar comprovante de tudo que deduzo?",
        answer:
          "Sim, por pelo menos 5 anos. A Receita Federal pode solicitar comprovação em malha fina, e sem nota fiscal ou recibo válido a dedução é glosada e você pode pagar imposto retroativo com multa.",
      },
      {
        question: "Vale a pena contribuir para PGBL só para deduzir imposto?",
        answer:
          "Pode valer para quem declara pelo modelo completo, contribui para o INSS ou para um regime próprio e fica no limite de 12% do rendimento tributável do ano. O imposto cai agora e o resgate é tributado no futuro.",
      },
      {
        question: "Quanto dá para economizar usando essas deduções esquecidas?",
        answer:
          "Cada R$ 1.000 em deduções válidas reduz o imposto entre R$ 75 e R$ 275, dependendo da sua alíquota marginal. Quem já tem o imposto zerado pela redução da Lei 15.270/2025 não economiza mais nada com deduções.",
      },
    ],
  },

  "contador-necessario-pj": {
    slug: "contador-necessario-pj",
    title: "Contador é Necessário para PJ?",
    description: "Quando contratar contador como PJ, custo, e como economizar.",
    category: "dica",
    calculator: "clt-vs-pj",
    imageUrl: "/blog/contador.jpg",
    imageAlt: "Contador e documentos contábeis",
    author: "Calcule Brasil",
    publishedAt: "2026-07-01",
    readingTime: 6,
    keywords: ["contador PJ", "custo contador", "imposto PJ", "contabilidade"],
    faqs: [
      {
        question: "É obrigatório ter contador sendo PJ?",
        answer:
          "Sim, menos para o MEI. O Código Civil obriga a empresa a manter escrituração contábil sob a responsabilidade de um contabilista habilitado (arts. 1.179 e 1.182), e isso vale também no Simples Nacional, que permite uma contabilidade simplificada. O MEI é dispensado.",
      },
      {
        question: "Quanto custa um contador para PJ pequeno?",
        answer:
          "No Simples Nacional, o valor típico fica entre R$ 300 e R$ 500 por mês. No Lucro Real, por causa da complexidade contábil, o custo sobe para R$ 600 a R$ 1.500 mensais ou mais, dependendo do volume de notas.",
      },
      {
        question: "O que exatamente um contador faz pelo PJ?",
        answer:
          "Apura e recolhe os impostos (DAS, IRPJ, CSLL), prepara a declaração anual (DEFIS ou ECF), organiza a folha de pró-labore, orienta sobre deduções permitidas e mantém a empresa regularizada perante o Fisco.",
      },
      {
        question: "MEI precisa de contador?",
        answer:
          "Não. A lei dispensa o MEI da escrituração contábil, e ele mesmo pode pagar o DAS, de valor fixo mensal, e entregar a declaração anual simplificada (DASN-SIMEI). O limite de faturamento é de R$ 81 mil em 2026 e de R$ 110 mil em 2027.",
      },
      {
        question: "Como saber se estou pagando caro demais pelo contador?",
        answer:
          "Compare pelo menos 3 orçamentos de escritórios de contabilidade na sua região e pergunte exatamente quais serviços estão incluídos (folha, impostos, consultoria). Preços muito baixos costumam vir com atendimento limitado.",
      },
      {
        question: "Um bom contador realmente compensa o custo mensal?",
        answer:
          "Na maioria dos casos sim. Um contador experiente identifica deduções, evita multas por erro de apuração e escolhe o regime tributário mais vantajoso, economias que costumam superar o valor do honorário mensal.",
      },
    ],
  },

  "despesas-dedutiveis-autonomo": {
    slug: "despesas-dedutiveis-autonomo",
    title: "Despesas Dedutíveis para Autônomo: O Guia Completo",
    description:
      "Descubra quais gastos um autônomo pode descontar do IRPF no livro-caixa, o que a Receita não aceita, a regra de um quinto para quem trabalha em casa e a comprovação exigida.",
    category: "guia",
    calculator: "inss-autonomo",
    imageUrl: "/blog/despesas-dedutiveis-autonomo.jpg",
    imageAlt: "Autônomo organizando comprovantes de despesas dedutíveis",
    author: "Calcule Brasil",
    publishedAt: "2026-07-07",
    readingTime: 8,
    keywords: [
      "despesas dedutíveis autônomo",
      "dedução IRPF autônomo",
      "o que autônomo pode descontar",
      "carnê-leão despesas",
    ],
    faqs: [
      {
        question: "Quais despesas um autônomo pode deduzir do IRPF?",
        answer:
          "As despesas de custeio escrituradas no livro-caixa: aluguel, água, luz, telefone e condomínio do espaço de trabalho, material de consumo, empregados e serviços necessários, propaganda da atividade e congressos da especialidade. Equipamentos, carro e combustível não entram.",
      },
      {
        question: "Como funciona a dedução do aluguel de home office?",
        answer:
          "Quando o imóvel é também a sua residência e não dá para comprovar a parte da atividade, a Receita aceita um quinto (20%) do aluguel e das contas da casa. A regra não considera a área ocupada pelo escritório.",
      },
      {
        question: "Internet e telefone são totalmente dedutíveis?",
        answer:
          "O telefone do escritório, sim. Em casa, vale a regra de um quinto da conta. A lista da Receita não cita a internet pelo nome: ela precisa cumprir o teste geral, de ser necessária para gerar a receita e estar comprovada em documento no seu nome.",
      },
      {
        question: "Preciso de nota fiscal para todas as despesas?",
        answer:
          "Sim. O documento precisa identificar você e a despesa: tíquete de caixa e recibo sem identificação não servem. Sem ele, a dedução pode ser glosada em uma malha fina, com cobrança do imposto não pago, multa e juros.",
      },
      {
        question: "Cursos e capacitação profissional entram como dedução?",
        answer:
          "Congressos e seminários necessários à sua especialidade entram no livro-caixa, com o certificado de comparecimento. Graduação, pós-graduação e curso técnico entram como despesa com instrução na declaração anual, que tem limite por pessoa. Curso de idiomas não é dedutível.",
      },
      {
        question: "Onde eu declaro essas despesas no carnê-leão?",
        answer:
          "No livro-caixa do carnê-leão, informando cada despesa dedutível junto com o comprovante correspondente. O sistema calcula automaticamente a base de cálculo do IRPF já descontando essas despesas.",
      },
    ],
  },

  "investimentos-isentos-irpf": {
    slug: "investimentos-isentos-irpf",
    title: "Investimentos Isentos de IRPF em 2026: Guia Completo",
    description:
      "Conheça investimentos que não pagam imposto de renda no Brasil: poupança, LCI, LCA e debêntures incentivadas, além de como o Tesouro Direto é tributado.",
    category: "guia",
    calculator: "irpf-2026",
    imageUrl: "/blog/investimentos-isentos-irpf.jpg",
    imageAlt: "Investimentos isentos de imposto de renda",
    author: "Calcule Brasil",
    publishedAt: "2026-07-11",
    readingTime: 8,
    keywords: [
      "investimentos isentos IRPF",
      "poupança LCI LCA",
      "debêntures incentivadas",
      "Tesouro Direto imposto",
    ],
    faqs: [
      {
        question: "Quais investimentos são totalmente isentos de IRPF?",
        answer:
          "Poupança, LCI (Letra de Crédito Imobiliário), LCA (Letra de Crédito do Agronegócio) e debêntures incentivadas são isentas de imposto de renda para pessoa física. Para LCI e LCA emitidas a partir de 2027, o Congresso aprovou um imposto de 5% que, em 12 de dezembro de 2026, aguardava sanção.",
      },
      {
        question: "LCI e LCA rendem mais que a poupança?",
        answer:
          "Normalmente sim. LCI e LCA costumam render entre 90% e 95% da taxa DI. A poupança rende 0,5% ao mês mais a TR quando a Selic está acima de 8,5% ao ano, e 70% da Selic mais a TR quando está em 8,5% ou menos.",
      },
      {
        question: "Debêntures incentivadas são totalmente isentas?",
        answer:
          "Sim, para pessoa física: a Lei 12.431/2011 fixa alíquota zero sobre o rendimento. O risco é maior que o de LCI e LCA, porque depende da saúde financeira da empresa que emitiu o título.",
      },
      {
        question: "Tesouro Direto paga imposto de renda?",
        answer:
          "Sim, segue a tabela regressiva: 22,5% para resgates em até 6 meses, caindo gradualmente até 15% para prazos acima de 2 anos. Quanto mais tempo você mantém o investimento, menor o imposto.",
      },
      {
        question: "Vale a pena migrar tudo para investimentos isentos?",
        answer:
          "Depende do seu perfil de risco e liquidez necessária. Isenção de IR aumenta o rendimento líquido, mas diversificar entre isentos e tributados (como Tesouro Direto) ajuda a equilibrar segurança, liquidez e retorno.",
      },
      {
        question: "Existe limite de valor para investir em LCI e LCA?",
        answer:
          "Não há limite legal de valor, mas cada instituição financeira define o valor mínimo de aplicação e o prazo de carência, que costuma variar de 90 dias a alguns anos conforme o produto.",
      },
    ],
  },
};

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts[slug];
}

/** Every post, newest first. Drives the blog index, which is what keeps the posts linked. */
export function listBlogPosts(): BlogPost[] {
  return Object.values(blogPosts).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
