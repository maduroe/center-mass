import { addDays, toDayNumber } from "./dates";

export const chartRanges = {
  "30d": { label: "Last 30 days", days: 30 },
  "90d": { label: "Last 90 days", days: 90 },
  "180d": { label: "Last 6 months", days: 180 },
  "365d": { label: "Last year", days: 365 },
  all: { label: "All time", days: null },
} as const;

export type ChartRange = keyof typeof chartRanges;

/** First calendar day included in a range ending today, or null for all time. */
export function rangeStart(range: ChartRange, today: string): string | null {
  const days = chartRanges[range].days;

  return days === null ? null : addDays(today, -days + 1);
}

export function filterPointsByRange<T extends { measuredOn: string }>(
  points: T[],
  range: ChartRange,
  today: string,
): T[] {
  const start = rangeStart(range, today);

  if (start === null) {
    return points;
  }

  return points.filter(
    (point) => point.measuredOn >= start && point.measuredOn <= today,
  );
}

/** The x-axis span, in day numbers, for the visible points. */
export function rangeDomain(
  points: { measuredOn: string }[],
  range: ChartRange,
  today: string,
): [number, number] {
  const start = rangeStart(range, today);
  let first = toDayNumber(start ?? points[0]?.measuredOn ?? today);
  let last = toDayNumber(start === null ? (points.at(-1)?.measuredOn ?? today) : today);

  if (first === last) {
    first -= 1;
    last += 1;
  }

  return [first, last];
}

/** Up to `maxTicks` whole-day ticks spread evenly across the domain. */
export function dayTicks(
  [first, last]: [number, number],
  maxTicks = 6,
): number[] {
  const span = last - first;
  const count = Math.min(maxTicks, span + 1);

  if (count <= 1) {
    return [first];
  }

  const ticks = Array.from({ length: count }, (_, index) =>
    Math.round(first + (index * span) / (count - 1)),
  );

  return [...new Set(ticks)];
}
