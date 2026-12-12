import { describe, expect, it } from "vitest";
import { edgeCacheKey } from "../src/server/edge-cache-key";

const ENDPOINT = "https://calculebrasil.com/api/fuel-prices";
const FUEL_LOOKUP = `${ENDPOINT}?uf=SP&fuel=gasolina`;
const SP_GASOLINE = { uf: "SP", fuel: "gasolina" };

describe("edgeCacheKey", () => {
  it("gives a new deploy a key the previous deploy never wrote", () => {
    expect(edgeCacheKey(FUEL_LOOKUP, SP_GASOLINE, "version-after-fix")).not.toBe(
      edgeCacheKey(FUEL_LOOKUP, SP_GASOLINE, "version-before-fix"),
    );
  });

  it("keeps the endpoint and the lookup in the key", () => {
    const key = new URL(edgeCacheKey(FUEL_LOOKUP, SP_GASOLINE, "v1"));

    expect(key.origin + key.pathname).toBe(ENDPOINT);
    expect(Object.fromEntries(key.searchParams)).toEqual({ ...SP_GASOLINE, _version: "v1" });
  });

  it("tells two lookups apart", () => {
    expect(edgeCacheKey(FUEL_LOOKUP, SP_GASOLINE, "v1")).not.toBe(
      edgeCacheKey(FUEL_LOOKUP, { ...SP_GASOLINE, uf: "RJ" }, "v1"),
    );
  });

  // Each of these reads the same cell of the same spreadsheet, so each must hit the same entry.
  it.each([
    ["the state in lower case", `${ENDPOINT}?uf=sp&fuel=gasolina`],
    ["the parameters in another order", `${ENDPOINT}?fuel=gasolina&uf=SP`],
    ["a parameter the route does not read", `${FUEL_LOOKUP}&utm_source=newsletter`],
    ["a fragment", `${FUEL_LOOKUP}#preco`],
    ["a _version of the visitor's own", `${FUEL_LOOKUP}&_version=version-before-fix`],
  ])("gives one lookup one entry, with %s", (_, url) => {
    expect(edgeCacheKey(url, SP_GASOLINE, "v1")).toBe(edgeCacheKey(FUEL_LOOKUP, SP_GASOLINE, "v1"));
  });
});
