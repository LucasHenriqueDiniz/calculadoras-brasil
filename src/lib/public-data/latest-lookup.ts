export type LookupOutcome<T> =
  { status: "answered"; data: T } | { status: "failed" } | { status: "cancelled" };

/**
 * One lookup at a time for one field, the latest one asked for.
 *
 * An answer can take ten seconds, and by then the visitor may have chosen another state or typed a
 * value of their own. Starting a lookup cancels the one before it, and `cancel` drops it with
 * nothing in its place. A cancelled lookup resolves as "cancelled" even when its answer arrives
 * anyway, and the caller then changes nothing.
 */
export function createLatestLookup() {
  let latest: AbortController | null = null;

  return {
    async run<T>(lookUp: (signal: AbortSignal) => Promise<T>): Promise<LookupOutcome<T>> {
      latest?.abort();
      const controller = new AbortController();
      latest = controller;

      try {
        const data = await lookUp(controller.signal);
        return controller.signal.aborted ? { status: "cancelled" } : { status: "answered", data };
      } catch {
        return { status: controller.signal.aborted ? "cancelled" : "failed" };
      }
    },
    cancel() {
      latest?.abort();
    },
  };
}
