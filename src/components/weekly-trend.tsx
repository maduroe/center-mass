"use client";

import { SummaryCell } from "@/components/summary-cell";
import { formatChange } from "@/lib/format-weight";
import type { WeightPoint } from "@/lib/rolling-average";
import { weeklyChange } from "@/lib/trend";
import { useToday } from "@/lib/use-today";

export function WeeklyTrend({
  points,
  className,
}: {
  points: WeightPoint[];
  className?: string;
}) {
  const change = weeklyChange(points, useToday());

  if (change === null) {
    return (
      <SummaryCell label="Weekly trend" value="—" className={className}>
        Needs 2 weigh-ins in each of the last 2 weeks
      </SummaryCell>
    );
  }

  return (
    <SummaryCell
      label="Weekly trend"
      value={formatChange(change)}
      className={className}
    >
      Last 7 days vs the 7 before
    </SummaryCell>
  );
}
