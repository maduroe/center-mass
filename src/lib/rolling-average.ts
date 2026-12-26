import { toDayNumber } from "./dates";

export type WeightPoint = {
  measuredOn: string;
  weightKg: number;
};

export type WeightPointWithAverage = WeightPoint & {
  rollingAverageKg: number;
};

export function average(values: number[]): number {
  if (values.length === 0) {
    throw new Error("Cannot calculate the average of an empty set.");
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * Collapses several weigh-ins on the same day into one point holding their
 * mean, so a day with two entries does not count twice in the average.
 * Expects points sorted by date, oldest first.
 */
export function mergeSameDay(points: WeightPoint[]): WeightPoint[] {
  const days: { measuredOn: string; weights: number[] }[] = [];

  for (const point of points) {
    const last = days.at(-1);

    if (last?.measuredOn === point.measuredOn) {
      last.weights.push(point.weightKg);
    } else {
      days.push({ measuredOn: point.measuredOn, weights: [point.weightKg] });
    }
  }

  return days.map(({ measuredOn, weights }) => ({
    measuredOn,
    weightKg: average(weights),
  }));
}

/**
 * Returns one point per day, each with the average of every day that has a
 * weigh-in within the last `windowDays` calendar days (including that day).
 * Missed days shrink the window instead of stretching it back in time.
 * Expects points sorted by date, oldest first.
 */
export function withRollingAverage(
  points: WeightPoint[],
  windowDays: number,
): WeightPointWithAverage[] {
  if (!Number.isInteger(windowDays) || windowDays < 1) {
    throw new Error("Window size must be a positive integer.");
  }

  const days = mergeSameDay(points);
  const dayNumbers = days.map((point) => toDayNumber(point.measuredOn));
  let windowStart = 0;

  return days.map((point, index) => {
    while (dayNumbers[windowStart] <= dayNumbers[index] - windowDays) {
      windowStart += 1;
    }

    const window = days
      .slice(windowStart, index + 1)
      .map(({ weightKg }) => weightKg);

    return {
      ...point,
      rollingAverageKg: average(window),
    };
  });
}
