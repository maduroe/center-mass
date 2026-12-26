import Link from "next/link";

import { DayAge } from "@/components/day-age";
import { RecentEntries } from "@/components/recent-entries";
import { SettingsForm } from "@/components/settings-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { WeightChart } from "@/components/weight-chart";
import { WeightEntryForm } from "@/components/weight-entry-form";
import { getRollingWindowSize, listWeightEntries } from "@/db/weights";
import { formatDate } from "@/lib/dates";
import { withRollingAverage } from "@/lib/rolling-average";

export const dynamic = "force-dynamic";

export default function Dashboard() {
  const entries = listWeightEntries("asc");
  const windowSize = getRollingWindowSize();
  const chartPoints = withRollingAverage(entries, windowSize);
  const latest = chartPoints.at(-1);

  return (
    <div className="grid gap-7 py-10 sm:py-14">
      <Card
        className="grid gap-0 py-0 shadow-lg shadow-primary/5 sm:grid-cols-3"
        aria-label="Weight summary"
      >
        <div className="border-b p-5 sm:border-r sm:border-b-0">
          <span className="text-xs text-muted-foreground">Latest weight</span>
          <strong className="mt-2 block whitespace-nowrap text-lg">
            {latest ? `${latest.weightKg.toFixed(1)} kg` : "No data"}
          </strong>
          {latest && (
            <span className="mt-1 block text-xs text-muted-foreground">
              {formatDate(latest.measuredOn, { dateStyle: "medium" })} ·{" "}
              <DayAge date={latest.measuredOn} />
            </span>
          )}
        </div>
        <div className="border-b bg-accent/70 p-5 sm:border-r sm:border-b-0">
          <span className="text-xs text-muted-foreground">
            {windowSize}-day average
          </span>
          <strong className="mt-2 block whitespace-nowrap text-lg">
            {latest ? `${latest.rollingAverageKg.toFixed(1)} kg` : "No data"}
          </strong>
          {latest && (
            <span className="mt-1 block text-xs text-muted-foreground">
              Through {formatDate(latest.measuredOn, { dateStyle: "medium" })}
            </span>
          )}
        </div>
        <div className="p-5">
          <span className="text-xs text-muted-foreground">Total entries</span>
          <strong className="mt-2 block text-lg">{entries.length}</strong>
        </div>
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
          <WeightChart points={chartPoints} windowSize={windowSize} />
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
