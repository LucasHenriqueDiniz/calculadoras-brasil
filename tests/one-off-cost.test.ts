import { createElement, type ComponentType, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Route as MovingRoute } from "../src/routes/calculadora-custo-mudanca";
import { Route as PetRoute } from "../src/routes/calculadora-custo-pet";

// The links and the header need a router around them, and the tables do not.
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  Link: ({ children }: { children?: ReactNode }) => createElement("a", null, children),
  useLocation: () => ({ pathname: "/calculadora-custo-mudanca" }),
}));

/** The page as it opens, as text, with a bar between the cells of a table. */
function textOf(route: { options: { component?: unknown } }): string {
  return renderToStaticMarkup(createElement(route.options.component as ComponentType))
    .replace(/<\/t[hd]>/g, "|")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ");
}

describe("the cost table of a move, which is paid once", () => {
  const moving = textOf(MovingRoute);

  /** By hand: 2.850 + 4.700 + 3.300 + 635 = 11.485, and 11.485 × 12 = 137.820. */
  it("totals what the move costs, and never that times twelve", () => {
    expect(moving).toContain("Total|R$ 11.485,00|100%|");
    expect(moving).not.toContain("137.820,00");
  });

  it("does not call the amounts monthly or yearly", () => {
    expect(moving).toContain("Categoria|Valor|%|");
    expect(moving).not.toContain("Total/mês");
  });
});

describe("the cost table of a monthly expense", () => {
  /** By hand: the pet page opens at R$ 386,67 a month, 4.640 a year. */
  it("keeps the monthly and the yearly columns", () => {
    const pet = textOf(PetRoute);
    expect(pet).toContain("Categoria|Mensal|Anual|%|");
    expect(pet).toContain("Total|R$ 386,67|R$ 4.640,00|100%|");
    expect(pet).toContain("Total/mês");
  });
});
