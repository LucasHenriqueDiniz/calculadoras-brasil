import { describe, expect, it } from "vitest";
import { nearestLevel } from "@/lib/nearest";

describe("nearestLevel", () => {
  it("finds the closest level, from inside and from past either end", () => {
    const levels = [1621, 2000, 5000, 20_000];
    expect(nearestLevel(levels, 4200)).toBe(5000);
    expect(nearestLevel(levels, 0)).toBe(1621);
    expect(nearestLevel(levels, 90_000)).toBe(20_000);
  });

  it("takes the lower level on a tie, and none without levels or without a value", () => {
    expect(nearestLevel([1000, 2000], 1500)).toBe(1000);
    expect(nearestLevel([], 10)).toBeUndefined();
    expect(nearestLevel([1000, 2000], null)).toBeUndefined();
  });
});
