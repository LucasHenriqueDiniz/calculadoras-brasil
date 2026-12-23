import { describe, expect, it } from "vitest";
import { hundredSquares } from "@/lib/hundred";

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

describe("hundredSquares", () => {
  it("gives each part its whole percentage when they are exact", () => {
    expect(hundredSquares([50, 30, 20])).toEqual([50, 30, 20]);
  });

  it("always draws a hundred squares, handing the leftovers to the largest remainders", () => {
    expect(hundredSquares([1, 1, 1])).toEqual([34, 33, 33]);
    expect(sum(hundredSquares([7, 11, 13, 17, 19, 23]))).toBe(100);
  });

  it("keeps a square for a part under one percent", () => {
    const squares = hundredSquares([9970, 10, 10, 10]);
    expect(squares).toEqual([97, 1, 1, 1]);
  });

  it("draws nothing for a part that is zero, negative or missing", () => {
    expect(hundredSquares([100, 0, -20])).toEqual([100, 0, 0]);
    expect(hundredSquares([0, 0])).toEqual([0, 0]);
    expect(hundredSquares([])).toEqual([]);
  });
});
