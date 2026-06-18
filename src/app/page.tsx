import Link from "next/link";
import { CircleCheck, TriangleAlert } from "lucide-react";

import { SettingsForm } from "@/components/settings-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { withRollingAverage } from "@/lib/rolling-average";

export const dynamic = "force-dynamic";

type DashboardProps = {
  searchParams: Promise<{
    error?: string;
    saved?: string;
  }>;
};

export default async function Dashboard({ searchParams }: DashboardProps) {
  const params = await searchParams;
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
        </div>
        <div className="border-b bg-accent/70 p-5 sm:border-r sm:border-b-0">
          <span className="text-xs text-muted-foreground">Current average</span>
          <strong className="mt-2 block whitespace-nowrap text-lg">
            {latest ? `${latest.rollingAverageKg.toFixed(1)} kg` : "No data"}
          </strong>
        </div>
        <div className="p-5">
          <span className="text-xs text-muted-foreground">Total entries</span>
          <strong className="mt-2 block text-lg">{entries.length}</strong>
        </div>
      </Card>

      {params.error && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertDescription>{params.error}</AlertDescription>
        </Alert>
      )}
      {params.saved && (
        <Alert className="border-primary/30 bg-primary/5 text-primary">
          <CircleCheck />
          <AlertDescription className="text-primary">
            Changes saved.
          </AlertDescription>
        </Alert>
      )}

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
              Smoothing
            </p>
            <CardTitle className="text-xl">Average settings</CardTitle>
            <CardDescription>
            Each point uses up to the latest {windowSize} measurements, including
            itself.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-auto">
            <SettingsForm windowSize={windowSize} />
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg shadow-primary/5">
        <CardHeader>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Progress
          </p>
          <CardTitle className="text-xl">Weight over time</CardTitle>
          <CardAction>
            <Button variant="ghost" asChild>
              <Link href="/history">View all history</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <WeightChart points={chartPoints} windowSize={windowSize} />
        </CardContent>
      </Card>
    </div>
  );
}
