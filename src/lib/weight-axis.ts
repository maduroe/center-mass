// Tick steps that read naturally on a weight axis, in kg.
const niceSteps = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100];

export type WeightAxis = {
  domain: [number, number];
  ticks: number[];
  /** Decimal places needed to label the ticks. */
  decimals: number;
};

/**
 * A y-axis that fits the data closely: a little headroom above and below,
 * with ticks on the finest readable step that fall inside that range. The
 * span never drops below `minSpanKg`, so tiny day-to-day noise is not blown
 * up into dramatic swings.
 */
export function weightAxis(
  values: number[],
  { maxTicks = 6, minSpanKg = 1, paddingRatio = 0.08 } = {},
): WeightAxis {
  let low = Math.min(...values);
  let high = Math.max(...values);
  const padding = (high - low) * paddingRatio;
  low -= padding;
  high += padding;

  if (high - low < minSpanKg) {
    const middle = (low + high) / 2;
    low = middle - minSpanKg / 2;
    high = middle + minSpanKg / 2;
  }

  // The finest step whose ticks inside the range stay readable. Work in whole
  // multiples of the step to avoid floating-point drift.
  const bounds = (step: number) => ({
    step,
    first: Math.ceil(low / step - 1e-9),
    last: Math.floor(high / step + 1e-9),
  });
  const { step, first, last } =
    niceSteps
      .map(bounds)
      .find(({ first, last }) => last - first + 1 <= maxTicks) ??
    bounds(niceSteps.at(-1)!);
  const decimals = step < 1 ? 1 : 0;
  const round = (value: number) => Number(value.toFixed(decimals));
  const ticks = Array.from({ length: last - first + 1 }, (_, index) =>
    round((first + index) * step),
  );

  // The axis ends at the padded data, not at the next tick, so there is no
  // dead band above or below the lines.
  return { domain: [low, high], ticks, decimals };
}

/**
 * The axis for the data plus a goal line, or null when the goal is so far
 * away that showing it would squeeze the data into less than half the chart.
 */
export function weightAxisWithGoal(
  values: number[],
  goalKg: number,
): WeightAxis | null {
  const span = ({ domain }: WeightAxis) => domain[1] - domain[0];
  const withGoal = weightAxis([...values, goalKg]);

  return span(withGoal) <= span(weightAxis(values)) * 2 ? withGoal : null;
}
