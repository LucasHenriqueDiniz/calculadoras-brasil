/** Which of the levels is closest to the value. The lower one on a tie. */
export function nearestLevel(levels: readonly number[], value: number): number | undefined {
  return levels.reduce<number | undefined>(
    (best, level) =>
      best === undefined || Math.abs(level - value) < Math.abs(best - value) ? level : best,
    undefined,
  );
}
