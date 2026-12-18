import type { FAQItem } from "@/components/calculator/FAQSection";
import { formatBRL } from "@/lib/format";
import { EXAMPLE_TARIFF } from "@/lib/calculators/electricityBill";
import { AC_12000, AC_9000, FRIDGE, FRIDGE_ONE_DOOR, SHOWER, WASHER, kwh } from "./typicalUse";

export const FAQ: FAQItem[] = [
  {
    question: "Qual é a tarifa de energia da minha região?",
    answer:
      "Varia por distribuidora. A calculadora sugere a tarifa residencial B1 da sua distribuidora a partir dos dados abertos da ANEEL, mas esse valor não inclui impostos nem bandeira tarifária, então a tarifa final da sua conta costuma ser maior. Para a estimativa mais fiel, use o valor por kWh que aparece na sua fatura.",
  },
  {
    question: "Como sei a tarifa da minha conta?",
    answer:
      "Ela aparece na fatura, em R$/kWh, já com ICMS, PIS e Cofins. Nos meses de bandeira amarela ou vermelha, há também um adicional por kWh. Uma forma simples de chegar à tarifa total é dividir o valor da conta pelo consumo do mês em kWh.",
  },
  {
    question: "Qual aparelho consome mais energia?",
    answer: `Com os usos típicos desta calculadora, o ar-condicionado lidera: um de 9.000 BTUs ligado 8 horas por dia consome ${kwh(AC_9000.kwhPerMonth)} por mês. Depois vêm a geladeira duplex frost free (${kwh(FRIDGE.kwhPerMonth)}) e o chuveiro elétrico (${kwh(SHOWER.kwhPerMonth)} com 15 minutos de banho por dia). O que pesa é potência vezes tempo de uso: o chuveiro tem a maior potência, mas fica pouco tempo ligado.`,
  },
  {
    question: "Quanto custa ligar o ar-condicionado 8 horas por dia?",
    answer: `Um aparelho de 9.000 BTUs (cerca de ${AC_9000.watts.toLocaleString("pt-BR")} W) consome ${kwh(AC_9000.kwhPerMonth)} por mês nesse uso, o que dá ${formatBRL(AC_9000.cost)} na tarifa de exemplo de ${formatBRL(EXAMPLE_TARIFF)} por kWh. Um de 12.000 BTUs (cerca de ${AC_12000.watts.toLocaleString("pt-BR")} W) consome ${kwh(AC_12000.kwhPerMonth)}, ou ${formatBRL(AC_12000.cost)}. Modelos inverter costumam gastar menos depois que o ambiente atinge a temperatura.`,
  },
  {
    question: "Por que o chuveiro elétrico consome tanto?",
    answer: `Porque a potência é muito alta, em torno de ${SHOWER.watts.toLocaleString("pt-BR")} W. Com 15 minutos de uso por dia, são ${kwh(SHOWER.kwhPerMonth)} por mês. Banhos mais curtos e a chave na posição verão, que usa menos potência, reduzem o consumo na mesma proporção.`,
  },
  {
    question: "Geladeira consome muito?",
    answer: `Menos do que parece. O compressor liga e desliga, então a geladeira não consome a potência da etiqueta durante 24 horas. Pelos valores de consumo contínuo publicados pela Eletrobrás, uma geladeira de 1 porta frost free gasta cerca de ${kwh(FRIDGE_ONE_DOOR.kwhPerMonth)} por mês, e uma duplex frost free, cerca de ${kwh(FRIDGE.kwhPerMonth)}. Modelos antigos e com vedação gasta consomem mais.`,
  },
  {
    question: "Quanto gasta a máquina de lavar?",
    answer: `Uma máquina de cerca de ${WASHER.watts} W usada uma hora por ciclo, ${WASHER.daysPerMonth} vezes por mês, consome ${kwh(WASHER.kwhPerMonth)}. Máquinas que aquecem a água gastam bem mais, porque aquecer é o que mais consome energia.`,
  },
  {
    question: "Onde encontro a potência (W) de um aparelho?",
    answer:
      "Na etiqueta de trás ou embaixo, ou no manual. Às vezes aparece em VA (volt-ampere), que pode ser usado como aproximação. Para geladeira e freezer, a etiqueta do Inmetro informa o consumo em kWh por mês, que é melhor que a potência para essa conta.",
  },
  {
    question: "A bandeira tarifária afeta meu cálculo?",
    answer:
      "Sim. Nas bandeiras amarela e vermelha, a Aneel acrescenta um valor a cada kWh consumido, definido mês a mês. Se você usar a tarifa total da conta de um mês com bandeira, o adicional já está incluído.",
  },
  {
    question: "Como reduzir a conta de luz sem perder conforto?",
    answer:
      "Trocar lâmpadas antigas por LED, regular o ar-condicionado entre 23 °C e 24 °C, encurtar os banhos e usar a posição verão do chuveiro, juntar roupa para a máquina de lavar e desligar aparelhos em standby. A tabela desta página mostra onde está o maior consumo: é por ali que a economia rende mais.",
  },
  {
    question: "O resultado funciona para qualquer cidade?",
    answer:
      "Sim. O consumo em kWh não muda de cidade para cidade: muda a tarifa. Escolha sua distribuidora ou informe a tarifa da sua conta.",
  },
];
