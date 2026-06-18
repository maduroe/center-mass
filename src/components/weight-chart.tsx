"use client";

import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import { ChartNoAxesCombined } from "lucide-react";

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
  filterPointsByRange,
} from "@/lib/chart-range";
import type { WeightPointWithAverage } from "@/lib/rolling-average";

type ChartPoint = WeightPointWithAverage & {
  label: string;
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

function shortDate(value: string, includeYear: boolean): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: includeYear ? "2-digit" : undefined,
  }).format(new Date(`${value}T00:00:00`));
}

export function WeightChart({
  points,
  windowSize,
}: {
  points: WeightPointWithAverage[];
  windowSize: number;
}) {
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

  const visiblePoints = filterPointsByRange(points, range);
  const firstYear = visiblePoints[0].measuredOn.slice(0, 4);
  const lastYear = visiblePoints.at(-1)!.measuredOn.slice(0, 4);
  const includeYear = firstYear !== lastYear;
  const data: ChartPoint[] = visiblePoints.map((point) => ({
    ...point,
    label: shortDate(point.measuredOn, includeYear),
  }));
  const weights = visiblePoints.flatMap((point) => [
    point.weightKg,
    point.rollingAverageKg,
  ]);
  const minimum = Math.floor(Math.min(...weights) - 1);
  const maximum = Math.ceil(Math.max(...weights) + 1);

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-muted-foreground">
          Showing {visiblePoints.length} of {points.length} measurements
        </p>
        <Select
          value={range}
          onValueChange={(value) => setRange(value as ChartRange)}
        >
          <SelectTrigger className="w-40" aria-label="X-axis range">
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

      <ChartContainer
        config={chartConfig}
        className="h-80 w-full aspect-auto sm:h-96"
      >
        <LineChart
          accessibilityLayer
          data={data}
          margin={{ top: 12, right: 16, left: -12, bottom: 0 }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tickMargin={10}
            minTickGap={28}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[minimum, maximum]}
            axisLine={false}
            tickLine={false}
            unit=" kg"
          />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) =>
                  payload[0]?.payload.measuredOn ?? ""
                }
                formatter={(value, name) => (
                  <div className="flex min-w-40 items-center justify-between gap-4">
                    <span className="text-muted-foreground">
                      {name === "weightKg"
                        ? "Weight"
                        : `${windowSize}-entry average`}
                    </span>
                    <span className="font-mono font-medium tabular-nums text-foreground">
                      {Number(value).toFixed(1)} kg
                    </span>
                  </div>
                )}
              />
            }
          />
          <ChartLegend
            content={<ChartLegendContent />}
          />
          <Line
            type="monotone"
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
    </div>
  );
}
