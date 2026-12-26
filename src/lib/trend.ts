import { addDays, toDayNumber } from "./dates";
import { average, type WeightPoint } from "./rolling-average";

const minDaysPerWeek = 2;
const paceWindowDays = 28;
const minPaceDays = 4;
const minPaceSpanDays = 14;

/**
 * The average of the 7 days ending today minus the average of the 7 days
 * before that. Null unless both weeks have weigh-ins on at least two days,
 * because one weigh-in says little about a week.
 * Expects one point per day.
 */
export function weeklyChange(
  points: WeightPoint[],
  today: string,
): number | null {
  const weekStart = addDays(today, -6);
  const previousStart = addDays(today, -13);
  const thisWeek: number[] = [];
  const previousWeek: number[] = [];

  for (const { measuredOn, weightKg } of points) {
    if (measuredOn > today || measuredOn < previousStart) {
      continue;
    }

    (measuredOn >= weekStart ? thisWeek : previousWeek).push(weightKg);
  }

  if (
    thisWeek.length < minDaysPerWeek ||
    previousWeek.length < minDaysPerWeek
  ) {
    return null;
  }

  return average(thisWeek) - average(previousWeek);
}

/**
 * Kilos per week over the last 28 days, as the slope of a straight line
 * fitted through every weigh-in. Steadier than comparing two weeks, so it is
 * what goal estimates use. Null when there is too little recent data.
 * Expects one point per day, oldest first.
 */
export function weeklyPace(
  points: WeightPoint[],
  today: string,
): number | null {
  const start = addDays(today, -paceWindowDays + 1);
  const recent = points.filter(
    ({ measuredOn }) => measuredOn >= start && measuredOn <= today,
  );
  const days = recent.map(({ measuredOn }) => toDayNumber(measuredOn));

  if (
    recent.length < minPaceDays ||
    days.at(-1)! - days[0] < minPaceSpanDays
  ) {
    return null;
  }

  const meanDay = average(days);
  const meanWeight = average(recent.map(({ weightKg }) => weightKg));
  let covariance = 0;
  let variance = 0;

  recent.forEach(({ weightKg }, index) => {
    const offset = days[index] - meanDay;
    covariance += offset * (weightKg - meanWeight);
    variance += offset * offset;
  });

  return (covariance / variance) * 7;
}
