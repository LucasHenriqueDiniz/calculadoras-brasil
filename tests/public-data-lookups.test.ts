import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createLatestLookup } from "../src/lib/public-data/latest-lookup";
import { isTypedValue } from "../src/lib/public-data/value-origin";

/**
 * The rules between a price the visitor typed and one a public source answers with, on
 * /calculadora-conta-de-luz and /calculadora-custo-carro (issues #67 and #68).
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

/**
 * A returning visitor's form lives under these keys: renaming one orphans it (decision D2). The two
 * origin keys are the only ones the fix for #67 added.
 */
describe("the storage keys of the two pages", () => {
  it.each([
    [
      "calculadora-conta-de-luz",
      ["tariff:v1", "tariff-origin:v1", "appliances:v2", "uf:v1", "distributor:v1"].map(
        (key) => `calculadoras-brasil:conta-luz:${key}`,
      ),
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
