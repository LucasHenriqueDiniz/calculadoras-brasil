import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { defaultFilter } from "cmdk";
import { distributorOption } from "../src/data/distributor-names";
import { createLatestLookup } from "../src/lib/public-data/latest-lookup";
import { publishedTariffs } from "../src/lib/public-data/published-tariffs";
import { isTypedValue } from "../src/lib/public-data/value-origin";

/**
 * The rules between a price the visitor typed and one a public source answers with, on
 * /calculadora-conta-de-luz and /calculadora-custo-carro (issues #67, #68 and #70).
 */

/** A lookup whose answer the test decides when to deliver. */
function pendingLookup<T>() {
  let answer!: (data: T) => void;
  let fail!: (error: Error) => void;
  let signal: AbortSignal | undefined;
  const promise = new Promise<T>((resolve, reject) => {
    answer = resolve;
    fail = reject;
  });
  return {
    lookUp: (given: AbortSignal) => {
      signal = given;
      return promise;
    },
    answer,
    fail,
    isAborted: () => signal?.aborted,
  };
}

describe("isTypedValue: what opening the page may replace", () => {
  const EXAMPLE = 0.95;
  const PUBLIC = 1.00431;

  it("keeps a value saved as typed, even one equal to the public price", () => {
    expect(isTypedValue("manual", 1.25, [EXAMPLE, PUBLIC])).toBe(true);
    expect(isTypedValue("manual", PUBLIC, [EXAMPLE, PUBLIC])).toBe(true);
  });

  it("replaces a value saved as public, even one the source no longer gives", () => {
    expect(isTypedValue("public", 0.98, [EXAMPLE, PUBLIC])).toBe(false);
  });

  it("never keeps an emptied field, which reads as zero", () => {
    expect(isTypedValue("manual", 0, [EXAMPLE, PUBLIC])).toBe(false);
    expect(isTypedValue(null, 0, [EXAMPLE, PUBLIC])).toBe(false);
  });

  describe.each([null, undefined])("a value saved before the origin was (%s)", (origin) => {
    it("is typed when it is neither the example nor a public price", () => {
      expect(isTypedValue(origin, 1.25, [EXAMPLE, PUBLIC])).toBe(true);
    });

    it("is not typed when it is one of them", () => {
      expect(isTypedValue(origin, EXAMPLE, [EXAMPLE, PUBLIC])).toBe(false);
      expect(isTypedValue(origin, PUBLIC, [EXAMPLE, PUBLIC])).toBe(false);
    });
  });
});

describe("publishedTariffs: what ANEEL may have answered on an earlier visit", () => {
  it("has CEEE-D's tariff of today and the one before the readjustment of 22 November 2026", async () => {
    const tariffs = await publishedTariffs("CEEE-D");

    expect(tariffs).toContain(1.00431);
    expect(tariffs).toContain(0.822);
  });

  it("is empty for a distributor the snapshot does not have", async () => {
    expect(await publishedTariffs("NOBODY")).toEqual([]);
  });
});

describe("createLatestLookup: an answer that arrives late changes nothing", () => {
  it("drops the first state's answer when the second state's came before it", async () => {
    const lookup = createLatestLookup();
    const saoPaulo = pendingLookup<number>();
    const acre = pendingLookup<number>();

    const first = lookup.run(saoPaulo.lookUp);
    const second = lookup.run(acre.lookUp);
    expect(saoPaulo.isAborted()).toBe(true);
    expect(acre.isAborted()).toBe(false);

    acre.answer(7.37);
    expect(await second).toEqual({ status: "answered", data: 7.37 });
    saoPaulo.answer(6.37);
    expect(await first).toEqual({ status: "cancelled" });
  });

  it("drops the answer when the visitor typed a value in the meantime", async () => {
    const lookup = createLatestLookup();
    const pending = pendingLookup<number>();

    const outcome = lookup.run(pending.lookUp);
    lookup.cancel();
    pending.answer(6.37);

    expect(await outcome).toEqual({ status: "cancelled" });
  });

  it("does not report a cancelled request as a source that is down", async () => {
    const lookup = createLatestLookup();
    const pending = pendingLookup<number>();

    const outcome = lookup.run(pending.lookUp);
    lookup.cancel();
    pending.fail(new DOMException("The operation was aborted.", "AbortError"));

    expect(await outcome).toEqual({ status: "cancelled" });
  });

  it("reports a failure, and answers the next lookup after it or after a cancel", async () => {
    const lookup = createLatestLookup();

    expect(await lookup.run(() => Promise.reject(new Error("502")))).toEqual({ status: "failed" });
    expect(await lookup.run(() => Promise.resolve(6.37))).toEqual({
      status: "answered",
      data: 6.37,
    });
    lookup.cancel();
    expect(await lookup.run(() => Promise.resolve(7.37))).toEqual({
      status: "answered",
      data: 7.37,
    });
  });
});

describe("distributorOption: the field finds a distributor by either name", () => {
  /** What SearchableSelectField hands to cmdk, scored by the filter cmdk uses. */
  function finds(agent: string, uf: string, search: string): boolean {
    const { label, description, keywords } = distributorOption({ distributor: agent, uf });
    return defaultFilter(`${label} ${description}`, search, keywords) > 0;
  }

  it("shows the name on the bill and keeps ANEEL's acronym as the value", () => {
    expect(distributorOption({ distributor: "ELETROPAULO", uf: "SP" })).toMatchObject({
      value: "ELETROPAULO",
      label: "Enel São Paulo",
      description: "ELETROPAULO",
    });
  });

  it("shows the acronym alone where the site has no other name for it", () => {
    expect(distributorOption({ distributor: "CEEE-D", uf: "RS" })).toMatchObject({
      value: "CEEE-D",
      label: "CEEE-D",
      description: "RS",
    });
  });

  it.each(["Enel", "enel são paulo", "enel sao paulo", "ELETROPAULO"])(
    "finds Enel São Paulo by %s",
    (search) => {
      expect(finds("ELETROPAULO", "SP", search)).toBe(true);
    },
  );

  it("finds Enel Ceará typed without the accent, and not under a name it does not have", () => {
    expect(finds("ENEL CE", "CE", "enel ceara")).toBe(true);
    expect(finds("ENEL CE", "CE", "cemig")).toBe(false);
  });
});

/**
 * A returning visitor's form lives under these keys: renaming one orphans it (decision D2). The fix
 * for #67 added the two origin keys, and the steps of D12 the last bill and the step on the display.
 */
describe("the storage keys of the two pages", () => {
  it.each([
    [
      "calculadora-conta-de-luz",
      [
        "tariff:v1",
        "tariff-origin:v1",
        "appliances:v2",
        "uf:v1",
        "distributor:v1",
        "bill:v1",
        "passos:v1",
      ].map((key) => `calculadoras-brasil:conta-luz:${key}`),
    ],
    [
      "calculadora-custo-carro",
      ["input:v2", "uf:v1", "price-origins:v1"].map(
        (key) => `calculadoras-brasil:custo-carro:${key}`,
      ),
    ],
  ])("%s saves under the keys it always had, plus the origin", (route, keys) => {
    const source = readFileSync(new URL(`../src/routes/${route}.tsx`, import.meta.url), "utf8");
    const used = [...source.matchAll(/"(calculadoras-brasil:[^"]+)"/g)].map((m) => m[1]);

    expect(used.sort()).toEqual([...keys].sort());
  });
});
