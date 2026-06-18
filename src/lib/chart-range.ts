import type { WeightPointWithAverage } from "./rolling-average";

export const chartRanges = {
  "30d": { label: "Last 30 days", days: 30 },
  "90d": { label: "Last 90 days", days: 90 },
  "180d": { label: "Last 6 months", days: 180 },
  "365d": { label: "Last year", days: 365 },
  all: { label: "All time", days: null },
} as const;

export type ChartRange = keyof typeof chartRanges;

export function filterPointsByRange(
  points: WeightPointWithAverage[],
  range: ChartRange,
): WeightPointWithAverage[] {
  const days = chartRanges[range].days;

  if (days === null || points.length === 0) {
    return points;
  }

  const latestDate = new Date(`${points.at(-1)!.measuredOn}T00:00:00Z`);
  const cutoff = new Date(latestDate);
  cutoff.setUTCDate(cutoff.getUTCDate() - days + 1);
  const cutoffDate = cutoff.toISOString().slice(0, 10);

  return points.filter((point) => point.measuredOn >= cutoffDate);
}
