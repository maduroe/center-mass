"use client";

import { daysBetween, describeAge } from "@/lib/dates";
import { useToday } from "@/lib/use-today";

/** "today", "yesterday" or "N days ago", relative to the viewer's local date. */
export function DayAge({ date }: { date: string }) {
  const today = useToday();

  return <>{describeAge(daysBetween(date, today))}</>;
}
