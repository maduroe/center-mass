import { addDays } from "./dates";
import { roundKg } from "./format-weight";

const minPaceKg = 0.05;
const maxEstimateDays = 730;

export type Goal = {
  weightKg: number;
  /** Average when the goal was set, or null if there were no weigh-ins. */
  startKg: number | null;
};

export type GoalEstimate =
  | { kind: "date"; date: string }
  /** More than two years away at the current pace. */
  | { kind: "distant" }
  /** Holding steady or moving away from the goal. */
  | { kind: "not-heading" }
  /** Not enough recent weigh-ins to tell. */
  | { kind: "unknown" };

export type GoalProgress =
  | { reached: true }
  | { reached: false; remainingKg: number; estimate: GoalEstimate };

/**
 * Compares the current average with the goal. The starting weight decides
 * whether the goal is to lose or to gain, so going past it still counts as
 * reached.
 */
export function goalProgress({
  goalKg,
  startKg,
  currentKg,
  paceKg,
  today,
}: {
  goalKg: number;
  startKg: number;
  currentKg: number;
  /** Kilos per week, or null when unknown. */
  paceKg: number | null;
  today: string;
}): GoalProgress {
  const direction = Math.sign(roundKg(goalKg - startKg));
  const remaining = roundKg(goalKg - currentKg);
  const reached = direction === 0 ? remaining === 0 : remaining * direction <= 0;

  if (reached) {
    return { reached: true };
  }

  return {
    reached: false,
    remainingKg: Math.abs(remaining),
    estimate: estimateArrival(remaining, paceKg, today),
  };
}

function estimateArrival(
  remainingKg: number,
  paceKg: number | null,
  today: string,
): GoalEstimate {
  if (paceKg === null) {
    return { kind: "unknown" };
  }

  if (
    Math.abs(paceKg) < minPaceKg ||
    Math.sign(paceKg) !== Math.sign(remainingKg)
  ) {
    return { kind: "not-heading" };
  }

  const days = Math.ceil((remainingKg / paceKg) * 7);

  return days > maxEstimateDays
    ? { kind: "distant" }
    : { kind: "date", date: addDays(today, days) };
}
