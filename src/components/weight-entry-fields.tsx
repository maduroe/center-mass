"use client";

import { useId } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { WeightEntry } from "@/db/weights";
import { useToday } from "@/lib/use-today";

/** Date, weight and note inputs, filled in from `entry` when editing. */
export function WeightEntryFields({ entry }: { entry?: WeightEntry }) {
  const today = useToday();
  const id = useId();

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={`${id}-date`}>Date</Label>
          <Input
            id={`${id}-date`}
            name="measuredOn"
            type="date"
            defaultValue={entry?.measuredOn ?? today}
            max={today}
            className="h-10"
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor={`${id}-weight`}>Weight (kg)</Label>
          <Input
            id={`${id}-weight`}
            name="weightKg"
            type="text"
            inputMode="decimal"
            pattern="[0-9]+([.,][0-9]+)?"
            title="A number like 80.5 or 80,5"
            placeholder="80.5"
            defaultValue={entry?.weightKg}
            className="h-10"
            required
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor={`${id}-note`}>
          Note <span className="font-normal text-muted-foreground">Optional</span>
        </Label>
        <Input
          id={`${id}-note`}
          name="note"
          type="text"
          maxLength={280}
          placeholder="After breakfast, post-workout, etc."
          defaultValue={entry?.note}
          className="h-10"
        />
      </div>
    </>
  );
}
