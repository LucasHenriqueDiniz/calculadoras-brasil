# Calcule Brasil

<img src=".github/home.webp" alt="A página inicial é uma calculadora: no visor, quanto custa um carro por mês, e em cada tecla uma das calculadoras" width="100%" />

**[calculebrasil.com](https://calculebrasil.com)** · Quanto sobra do salário, quanto custa ter um carro, quanto pesa a conta de luz. São 12 calculadoras grátis para as contas do dia a dia no Brasil, sem cadastro.

| O que sobra do salário | O que você gasta |
| --- | --- |
| [Salário líquido](https://calculebrasil.com/calculadora-salario-liquido), com hora extra e adicional noturno | [Custo do carro](https://calculebrasil.com/calculadora-custo-carro) por mês |
| Imposto de renda (IRPF 2026) | [Morar sozinho](https://calculebrasil.com/calculadora-morar-sozinho) |
| CLT ou PJ | [Conta de luz](https://calculebrasil.com/calculadora-conta-de-luz), por aparelho |
| INSS de autônomo | Assinaturas |
| Previdência complementar | Mudança |
| Benefícios sem imposto | Animal de estimação |

O site também compara a [tarifa de energia](https://calculebrasil.com/tarifa-de-energia) das distribuidoras, com os dados abertos da ANEEL. De onde sai cada valor está na [metodologia](https://calculebrasil.com/metodologia).

<img src=".github/salario-liquido.webp" alt="A calculadora de salário líquido pede um valor por vez e mostra onde achar cada um no holerite" width="100%" />

## Rodar no computador

Com Node 22.13 ou mais novo e pnpm:

```bash
pnpm install --frozen-lockfile
pnpm run dev      # http://localhost:8080
pnpm run check    # tipos, lint, testes, build e SEO, antes de abrir um PR
```

## Como foi feito

- **TanStack Start** em **Cloudflare Workers**. As 37 páginas são montadas no build, então o texto chega pronto mesmo sem JavaScript.
- As contas ficam em `src/lib/calculators/`, em funções puras, cada uma com o seu teste.
- O preço do combustível (ANP) e a tarifa de energia (ANEEL) vêm de APIs do próprio site, com cópia guardada. Quando a fonte cai, a calculadora continua, com o valor digitado à mão.

Quem vai mexer no código encontra as APIs, a publicação e o passo a passo de uma calculadora nova em [docs/development.md](docs/development.md) (em inglês, como o resto do código).

## Licença

[MIT](LICENSE)
