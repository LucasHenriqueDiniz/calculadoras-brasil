import { Link } from "@tanstack/react-router";
import { Prose } from "@/components/layout/PageShell";
import { DISTRIBUTOR_PAGES } from "@/data/distributor-pages";
import { EXAMPLE_TARIFF } from "@/lib/calculators/electricityBill";
import { formatBRL } from "@/lib/format";
import { AC_9000, FRIDGE, kwh } from "./typicalUse";

export function ElectricityArticle() {
  return (
    <Prose collapsibleTitle="Saiba mais sobre a conta de luz">
      <h2>Como funciona o cálculo</h2>
      <p>O consumo de qualquer aparelho elétrico segue uma fórmula simples:</p>
      <p>
        <strong>
          kWh por mês = (potência em watts × horas por dia × dias por mês × quantidade) ÷ 1.000
        </strong>
      </p>
      <p>
        O custo mensal é o consumo em kWh multiplicado pela tarifa da sua distribuidora, informada
        em R$/kWh. Por exemplo, um ar-condicionado de 9.000 BTUs (
        {AC_9000.watts.toLocaleString("pt-BR")} W) ligado 8 horas por dia consome{" "}
        {kwh(AC_9000.kwhPerMonth)} por mês. Com uma tarifa de {formatBRL(EXAMPLE_TARIFF)}/kWh, isso
        dá {formatBRL(AC_9000.cost)} por mês.
      </p>
      <p>
        Geladeira e freezer são a exceção à fórmula: o compressor liga e desliga ao longo do dia,
        então a potência da etiqueta vezes 24 horas superestima o consumo duas a quatro vezes. Por
        isso a calculadora usa para eles a potência média que reproduz os valores de consumo da
        Eletrobrás: {kwh(FRIDGE.kwhPerMonth)} por mês para uma geladeira duplex frost free.
      </p>

      <h2>Os campeões da conta de luz</h2>
      <p>Na maioria das casas, três grupos de aparelhos respondem pela maior parte da fatura:</p>
      <ul>
        <li>
          <strong>Chuveiro elétrico:</strong> potência muito alta (entre 4.500 W e 7.500 W). Banhos
          longos no inverno são o principal vilão sazonal.
        </li>
        <li>
          <strong>Geladeira e freezer:</strong> potência relativamente baixa, mas ficam ligados 24
          horas por dia, todos os dias do mês.
        </li>
        <li>
          <strong>Ar-condicionado:</strong> em regiões quentes, pode ser o item mais caro do mês,
          especialmente em quartos onde o aparelho fica ligado durante o sono.
        </li>
      </ul>
      <p>
        Outros aparelhos que pesam quando usados com frequência: secadora de roupas, ferro de
        passar, forno elétrico e secador/chapinha.
      </p>

      <h2>Como reduzir a conta sem perder conforto</h2>
      <ul>
        <li>Reduzir o tempo de banho no inverno e usar a chave em "verão" quando der.</li>
        <li>Configurar o ar-condicionado em 23–24 °C, com modo econômico ativado.</li>
        <li>Trocar lâmpadas incandescentes ou fluorescentes por LED.</li>
        <li>Juntar roupa suficiente para usar a máquina de lavar com a carga cheia.</li>
        <li>
          Desligar aparelhos em standby — TVs, vídeo-games e desktops consomem mesmo desligados.
        </li>
        <li>Verificar a vedação da geladeira (porta encaixando bem) e evitar abrir muito.</li>
        <li>Usar o ferro de passar com a maior quantidade de roupas de uma vez.</li>
      </ul>

      <h2>Sobre a tarifa e as bandeiras</h2>
      <p>
        A tarifa que aparece na sua conta já inclui impostos (ICMS, PIS, Cofins) e pode variar mês a
        mês conforme a bandeira tarifária definida pela Aneel:
      </p>
      <ul>
        <li>
          <strong>Verde:</strong> sem adicional.
        </li>
        <li>
          <strong>Amarela:</strong> pequeno adicional por kWh consumido.
        </li>
        <li>
          <strong>Vermelha (patamar 1 ou 2):</strong> adicional maior, comum em períodos de seca.
        </li>
      </ul>
      <p>
        Para uma estimativa fiel ao mês atual, use a tarifa total que aparece no detalhamento da sua
        fatura mais recente. Para uma média anual, considere uma tarifa intermediária.
      </p>

      <h2>Fonte da tarifa de energia</h2>
      <p>
        A sugestão automática consulta o{" "}
        <a href="https://dadosabertos.aneel.gov.br/" target="_blank" rel="noreferrer">
          portal de dados abertos da ANEEL
        </a>
        , usando a tarifa B1 residencial convencional vigente para a distribuidora informada. O
        valor público combina TUSD e TE, mas não inclui impostos, bandeiras tarifárias, iluminação
        pública nem regras específicas da sua fatura. O cache é atualizado semanalmente e o valor
        continua editável.
      </p>
      <p>
        Para comparar a sua distribuidora com as outras, o{" "}
        <Link to="/tarifa-de-energia">ranking das tarifas de energia por distribuidora</Link> mostra
        a tarifa residencial em vigor de cada uma e quanto ela mudou em 12 meses. O histórico de
        cada reajuste desde 2010 está nas páginas das distribuidoras com mais consumidores:{" "}
        {DISTRIBUTOR_PAGES.map((page, i) => (
          <span key={page.slug}>
            <Link to="/tarifa-de-energia/$slug" params={{ slug: page.slug }}>
              {page.name}
            </Link>
            {i < DISTRIBUTOR_PAGES.length - 1 ? ", " : "."}
          </span>
        ))}
      </p>

      <h2>Limitações</h2>
      <p>
        A calculadora é uma estimativa educativa. O consumo real varia conforme o modelo, a
        eficiência energética (selo Procel/Inmetro), a idade do aparelho, a temperatura ambiente e
        os hábitos de uso. Para medições precisas, existem medidores de consumo (watt-meter) que se
        conectam à tomada e mostram o gasto real do aparelho.
      </p>
    </Prose>
  );
}
