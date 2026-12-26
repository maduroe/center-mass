import Link from "next/link";

import { DayAge } from "@/components/day-age";
import { GoalSummary } from "@/components/goal-summary";
import { RecentEntries } from "@/components/recent-entries";
import { SettingsForm } from "@/components/settings-form";
import { SummaryCell } from "@/components/summary-cell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { WeeklyTrend } from "@/components/weekly-trend";
import { WeightChart } from "@/components/weight-chart";
import { WeightEntryForm } from "@/components/weight-entry-form";
import { getGoal, getRollingWindowSize, listWeightEntries } from "@/db/weights";
import { formatDate } from "@/lib/dates";
import { withRollingAverage } from "@/lib/rolling-average";

export const dynamic = "force-dynamic";

export default function Dashboard() {
  const entries = listWeightEntries("asc");
  const windowSize = getRollingWindowSize();
  const goal = getGoal();
  const chartPoints = withRollingAverage(entries, windowSize);
  const latest = chartPoints.at(-1);

  return (
    <div className="grid gap-7 py-10 sm:py-14">
      <Card
        className="grid grid-cols-2 gap-0 py-0 shadow-lg shadow-primary/5 lg:grid-cols-4"
        role="group"
        aria-label="Weight summary"
      >
        <SummaryCell
          label="Latest weight"
          value={latest ? `${latest.weightKg.toFixed(1)} kg` : "No data"}
          className="border-r border-b lg:border-b-0"
        >
          {latest && (
            <>
              {formatDate(latest.measuredOn, { dateStyle: "medium" })} ·{" "}
              <DayAge date={latest.measuredOn} />
            </>
          )}
        </SummaryCell>
        <SummaryCell
          label={`${windowSize}-day average`}
          value={latest ? `${latest.rollingAverageKg.toFixed(1)} kg` : "No data"}
          className="border-b bg-accent/70 lg:border-r lg:border-b-0"
        >
          {latest && (
            <>Through {formatDate(latest.measuredOn, { dateStyle: "medium" })}</>
          )}
        </SummaryCell>
        <WeeklyTrend points={chartPoints} className="border-r" />
        <GoalSummary goal={goal} points={chartPoints} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <Card className="shadow-lg shadow-primary/5">
          <CardHeader>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              New measurement
            </p>
            <CardTitle className="text-xl">Add a weigh-in</CardTitle>
          </CardHeader>
          <CardContent>
            <WeightEntryForm />
          </CardContent>
        </Card>

        <Card className="shadow-lg shadow-primary/5">
          <CardHeader>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Log
            </p>
            <CardTitle className="text-xl">Recent weigh-ins</CardTitle>
            <CardAction>
              <Button variant="ghost" asChild>
                <Link href="/history">View all</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <RecentEntries entries={entries} />
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg shadow-primary/5">
        <CardHeader>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Progress
          </p>
          <CardTitle className="text-xl">Weight over time</CardTitle>
        </CardHeader>
        <CardContent>
          <WeightChart
            points={chartPoints}
            windowSize={windowSize}
            goalKg={goal?.weightKg}
          />
        </CardContent>
      </Card>

      <Card className="shadow-lg shadow-primary/5 lg:grid lg:grid-cols-2 lg:items-end">
        <CardHeader>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Smoothing
          </p>
          <CardTitle className="text-xl">Average settings</CardTitle>
          <CardDescription>
            Each point averages your weigh-ins from the last {windowSize}{" "}
            {windowSize === 1 ? "day" : "days"}, including that day.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm windowSize={windowSize} />
        </CardContent>
      </Card>
    </div>
  );
}
