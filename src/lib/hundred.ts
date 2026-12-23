/**
 * How many squares out of a hundred each part of a total takes. Rounding every share on its own
 * leaves 99 or 101 squares, so the ones left over go to the largest remainders. A part that exists
 * keeps at least one square: a cost of 0.3% is small, not absent.
 */
export function hundredSquares(values: readonly number[]): number[] {
  const amounts = values.map((value) => (value > 0 ? value : 0));
  const total = amounts.reduce((sum, value) => sum + value, 0);
  if (total <= 0) return values.map(() => 0);

  const exact = amounts.map((value) => (value / total) * 100);
  const squares = exact.map((share) => (share > 0 ? Math.max(1, Math.floor(share)) : 0));
  let missing = 100 - squares.reduce((sum, count) => sum + count, 0);

  const byRemainder = exact
    .map((share, index) => ({ index, remainder: share - squares[index] }))
    .filter(({ index }) => amounts[index] > 0)
    .sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; missing > 0; i = (i + 1) % byRemainder.length, missing--) {
    squares[byRemainder[i].index]++;
  }
  // The guaranteed squares may have gone over a hundred: the largest part gives them back.
  while (missing < 0) {
    squares[squares.indexOf(Math.max(...squares))]--;
    missing++;
  }
  return squares;
}
