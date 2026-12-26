export type RecentEntry<T> = T & {
  /** Change from the weigh-in before this one, or null for the first ever. */
  changeKg: number | null;
};

/**
 * The newest `count` weigh-ins, newest first, each with its change from the
 * weigh-in before it. Expects entries sorted oldest first.
 */
export function recentWithChange<T extends { weightKg: number }>(
  entries: T[],
  count: number,
): RecentEntry<T>[] {
  const start = Math.max(0, entries.length - count);

  return entries
    .slice(start)
    .map((entry, offset) => {
      const previous = entries[start + offset - 1];

      return {
        ...entry,
        changeKg: previous ? entry.weightKg - previous.weightKg : null,
      };
    })
    .reverse();
}
