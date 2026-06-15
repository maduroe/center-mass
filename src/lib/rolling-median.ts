export type WeightPoint = {
  measuredOn: string;
  weightKg: number;
};

export type WeightPointWithMedian = WeightPoint & {
  rollingMedianKg: number;
};

export function median(values: number[]): number {
  if (values.length === 0) {
    throw new Error("Cannot calculate the median of an empty set.");
  }

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 1) {
    return sorted[middle];
  }

  return (sorted[middle - 1] + sorted[middle]) / 2;
}

export function withRollingMedian(
  points: WeightPoint[],
  windowSize: number,
): WeightPointWithMedian[] {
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
      rollingMedianKg: median(window),
    };
  });
}
