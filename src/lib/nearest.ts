/** Which of the levels is closest to the value. The lower one on a tie, and none without a value. */
export function nearestLevel(levels: readonly number[], value: number | null): number | undefined {
  if (value === null) return undefined;
  return levels.reduce<number | undefined>(
    (best, level) =>
      best === undefined || Math.abs(level - value) < Math.abs(best - value) ? level : best,
    undefined,
  );
}
