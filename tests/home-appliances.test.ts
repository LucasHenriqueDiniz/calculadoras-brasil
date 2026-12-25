import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ApplianceDrawing } from "@/components/calculator/electricity/ApplianceDrawing";
import {
  HOME_APPLIANCES,
  homeApplianceOf,
  isUseOf,
  modelPatch,
  typicalRow,
  useInWords,
} from "@/components/calculator/electricity/homeAppliances";
import { APPLIANCE_PRESETS } from "@/lib/calculators/electricityBill";

const byId = (id: string) => HOME_APPLIANCES.find((appliance) => appliance.id === id)!;
const rowOf = (id: string) => ({ id, ...typicalRow(byId(id)) });

describe("the appliances a visitor chooses by their drawing", () => {
  it("stand for every row of the catalogue, each one once", () => {
    const names = HOME_APPLIANCES.flatMap(({ presets }) => presets.map(({ name }) => name));
    expect(names.sort()).toEqual(APPLIANCE_PRESETS.map(({ name }) => name).sort());
  });

  it("have the catalogue's typical use among the keys that change it", () => {
    for (const appliance of HOME_APPLIANCES) {
      const row = rowOf(appliance.id);
      if (appliance.uses.length === 0) {
        expect([row.hoursPerDay, row.daysPerMonth], appliance.id).toEqual([24, 30]);
      } else {
        expect(
          appliance.uses.filter((use) => isUseOf(use, row)),
          appliance.id,
        ).toHaveLength(1);
      }
    }
  });

  it("each have a drawing of their own", () => {
    const drawings = [...HOME_APPLIANCES.map(({ id }) => id), "something a visitor named"].map(
      (id) => renderToStaticMarkup(createElement(ApplianceDrawing, { id })),
    );
    expect(new Set(drawings).size).toBe(drawings.length);
  });

  it("changes the model without touching how long it is on", () => {
    expect(modelPatch("Ar-condicionado 12.000 BTUs")).toEqual({
      name: "Ar-condicionado 12.000 BTUs",
      watts: 1200,
    });
    expect(homeApplianceOf({ name: "Ar-condicionado 12.000 BTUs" })?.id).toBe("air-conditioner");
    expect(homeApplianceOf({ name: "Bomba do poço" })).toBeUndefined();
  });

  it("says the use of a row in a few words", () => {
    expect(useInWords(rowOf("shower"))).toBe("15 minutos por dia");
    expect(useInWords(rowOf("fridge"))).toBe("O dia todo");
    expect(useInWords({ ...rowOf("fan"), hoursPerDay: 24 })).toBe("O dia todo");
    expect(useInWords(rowOf("washer"))).toBe("3x por semana");
    expect(useInWords(rowOf("lamp"))).toBe("6 acesas");
    expect(useInWords({ ...rowOf("tv"), quantity: 2 })).toBe("2 aparelhos, 5 horas por dia");
    expect(useInWords({ ...rowOf("tv"), hoursPerDay: 2.5 })).toBe("2,5 h por dia, 30 dias");
  });
});
