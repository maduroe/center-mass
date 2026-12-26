"use client";

import { Pencil } from "lucide-react";

import { GoalDialog } from "@/components/goal-dialog";
import { SummaryCell } from "@/components/summary-cell";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { type Goal, type GoalEstimate, goalProgress } from "@/lib/goal";
import type { WeightPointWithAverage } from "@/lib/rolling-average";
import { weeklyPace } from "@/lib/trend";
import { useToday } from "@/lib/use-today";

function describeEstimate(estimate: GoalEstimate): string {
  switch (estimate.kind) {
    case "date":
      return `Around ${formatDate(estimate.date, { dateStyle: "medium" })} at your 4-week pace`;
    case "distant":
      return "More than 2 years away at your 4-week pace";
    case "not-heading":
      return "Your last 4 weeks aren't heading there yet";
    case "unknown":
      return "Weigh in for 2 weeks to see an estimated date";
  }
}

export function GoalSummary({
  goal,
  points,
  className,
}: {
  goal: Goal | null;
  points: WeightPointWithAverage[];
  className?: string;
}) {
  const today = useToday();

  if (!goal) {
    return (
      <SummaryCell
        label="Goal"
        value={
          <GoalDialog goal={null}>
            <Button variant="secondary">Set a goal</Button>
          </GoalDialog>
        }
        className={className}
      />
    );
  }

  const label = `Goal: ${goal.weightKg.toFixed(1)} kg`;
  const action = (
    <GoalDialog goal={goal}>
      <Button
        variant="ghost"
        size="icon"
        className="text-muted-foreground"
        aria-label="Edit goal"
      >
        <Pencil />
      </Button>
    </GoalDialog>
  );
  const latest = points.at(-1);

  if (!latest) {
    return (
      <SummaryCell
        label="Goal"
        value={`${goal.weightKg.toFixed(1)} kg`}
        action={action}
        className={className}
      >
        Add a weigh-in to see your progress
      </SummaryCell>
    );
  }

  const progress = goalProgress({
    goalKg: goal.weightKg,
    startKg: goal.startKg ?? points[0].rollingAverageKg,
    currentKg: latest.rollingAverageKg,
    paceKg: weeklyPace(points, today),
    today,
  });

  return (
    <SummaryCell
      label={label}
      value={
        progress.reached
          ? "Reached"
          : `${progress.remainingKg.toFixed(1)} kg to go`
      }
      action={action}
      className={className}
    >
      {progress.reached
        ? "Based on your average"
        : describeEstimate(progress.estimate)}
    </SummaryCell>
  );
}
