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

export function withRollingAverage(
  points: WeightPoint[],
  windowSize: number,
): WeightPointWithAverage[] {
  if (!Number.isInteger(windowSize) || windowSize < 1) {
    throw new Error("Window size must be a positive integer.");
  }

  return points.map((point, index) => {
    const windowStart = Math.max(0, index - windowSize + 1);
    const window = points
      .slice(windowStart, index + 1)
      .map(({ weightKg }) => weightKg);

    return {
      ...point,
      rollingAverageKg: average(window),
    };
  });
}
