"use client";

import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import { ChartNoAxesCombined } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  chartRanges,
  type ChartRange,
  dayTicks,
  filterPointsByRange,
  rangeDomain,
} from "@/lib/chart-range";
import { formatDate, fromDayNumber, toDayNumber } from "@/lib/dates";
import type { WeightPointWithAverage } from "@/lib/rolling-average";
import { useToday } from "@/lib/use-today";
import { weightAxis, weightAxisWithGoal } from "@/lib/weight-axis";

type ChartPoint = WeightPointWithAverage & {
  day: number;
};

const chartConfig = {
  weightKg: {
    label: "Weight",
    color: "var(--chart-1)",
  },
  rollingAverageKg: {
    label: "Rolling average",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export function WeightChart({
  points,
  windowSize,
  goalKg,
}: {
  points: WeightPointWithAverage[];
  windowSize: number;
  goalKg?: number;
}) {
  const today = useToday();
  const [range, setRange] = useState<ChartRange>("90d");

  if (points.length === 0) {
    return (
      <Empty className="min-h-72">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ChartNoAxesCombined />
          </EmptyMedia>
          <EmptyDescription>
            Your chart will appear after the first weigh-in.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const visiblePoints = filterPointsByRange(points, range, today);
  const domain = rangeDomain(visiblePoints, range, today);
  const includeYear =
    fromDayNumber(domain[0]).slice(0, 4) !== fromDayNumber(domain[1]).slice(0, 4);
  const tickLabel = (day: number) =>
    formatDate(fromDayNumber(day), {
      month: "short",
      day: "numeric",
      year: includeYear ? "2-digit" : undefined,
    });
  const data: ChartPoint[] = visiblePoints.map((point) => ({
    ...point,
    day: toDayNumber(point.measuredOn),
  }));
  const weights = visiblePoints.flatMap((point) => [
    point.weightKg,
    point.rollingAverageKg,
  ]);
  const goalAxis =
    goalKg === undefined ? null : weightAxisWithGoal(weights, goalKg);
  const yAxis = goalAxis ?? weightAxis(weights);
  const goalIsBelow = goalKg !== undefined && goalKg < weights[0];
  const lastWeighIn = points.at(-1)!.measuredOn;

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-muted-foreground">
          Showing {visiblePoints.length} of {points.length}{" "}
          {points.length === 1 ? "day" : "days"} with weigh-ins
          {goalKg !== undefined && !goalAxis && visiblePoints.length > 0 && (
            <>
              . Your goal of {goalKg.toFixed(1)} kg is{" "}
              {goalIsBelow ? "below" : "above"} this view.
            </>
          )}
        </p>
        <Select
          value={range}
          onValueChange={(value) => setRange(value as ChartRange)}
        >
          <SelectTrigger className="w-40" aria-label="Time range">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {Object.entries(chartRanges).map(([value, option]) => (
              <SelectItem key={value} value={value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {visiblePoints.length === 0 ? (
        <Empty className="h-80 border sm:h-96">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ChartNoAxesCombined />
            </EmptyMedia>
            <EmptyDescription>
              No weigh-ins in this period. Your last one was on{" "}
              {formatDate(lastWeighIn, { dateStyle: "medium" })}.
            </EmptyDescription>
          </EmptyHeader>
          <Button variant="secondary" onClick={() => setRange("all")}>
            Show all time
          </Button>
        </Empty>
      ) : (
        <ChartContainer
          config={chartConfig}
          className="h-80 w-full aspect-auto sm:h-96"
        >
          <LineChart
            accessibilityLayer
            data={data}
            margin={{ top: 12, right: 16, left: 0, bottom: 0 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="day"
              type="number"
              scale="time"
              domain={domain}
              ticks={dayTicks(domain)}
              tickFormatter={tickLabel}
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              minTickGap={16}
            />
            <YAxis
              domain={yAxis.domain}
              ticks={yAxis.ticks}
              tickFormatter={(value: number) =>
                `${value.toFixed(yAxis.decimals)} kg`
              }
              axisLine={false}
              tickLine={false}
              width={yAxis.decimals > 0 ? 64 : 52}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) => {
                    const measuredOn = payload[0]?.payload.measuredOn;
                    return measuredOn
                      ? formatDate(measuredOn, {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "";
                  }}
                  formatter={(value, name) => (
                    <div className="flex min-w-40 items-center justify-between gap-4">
                      <span className="text-muted-foreground">
                        {name === "weightKg"
                          ? "Weight"
                          : `${windowSize}-day average`}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-foreground">
                        {Number(value).toFixed(1)} kg
                      </span>
                    </div>
                  )}
                />
              }
            />
            {goalAxis && goalKg !== undefined && (
              <ReferenceLine
                y={goalKg}
                stroke="var(--foreground)"
                strokeOpacity={0.6}
                strokeDasharray="6 4"
                label={{
                  value: `Goal ${goalKg.toFixed(1)} kg`,
                  // On the side facing away from the data.
                  position: goalIsBelow ? "insideTopLeft" : "insideBottomLeft",
                  fill: "var(--foreground)",
                  fontSize: 12,
                }}
              />
            )}
            <ChartLegend content={<ChartLegendContent />} />
            <Line
              type="linear"
              dataKey="weightKg"
              stroke="var(--color-weightKg)"
              strokeWidth={2}
              dot={{ r: 3, fill: "var(--card)", strokeWidth: 2 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="rollingAverageKg"
              stroke="var(--color-rollingAverageKg)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ChartContainer>
      )}
    </div>
  );
}
