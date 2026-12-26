"use server";

import { revalidatePath } from "next/cache";

import {
  countEntriesOn,
  createWeightEntry,
  deleteWeightEntry,
  getGoal,
  getRollingWindowSize,
  listWeightEntries,
  restoreWeightEntry,
  updateGoal,
  updateRollingWindowSize,
  updateWeightEntry,
  type WeightEntry,
} from "@/db/weights";
import { formatDate } from "@/lib/dates";
import { withRollingAverage } from "@/lib/rolling-average";
import {
  deletedEntrySchema,
  entryIdSchema,
  goalSchema,
  settingsSchema,
  weightEntrySchema,
} from "@/lib/validation";

export type FormState = {
  status: "idle" | "success" | "error";
  message: string;
};

function readString(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "");
}

function parseEntry(formData: FormData) {
  return weightEntrySchema.safeParse({
    measuredOn: readString(formData, "measuredOn"),
    weightKg: readString(formData, "weightKg"),
    note: readString(formData, "note"),
  });
}

function revalidateEntries(): void {
  revalidatePath("/");
  revalidatePath("/history");
}

export async function addWeightEntry(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const result = parseEntry(formData);

  if (!result.success) {
    return { status: "error", message: result.error.issues[0].message };
  }

  const { measuredOn, weightKg } = result.data;
  createWeightEntry(result.data);
  revalidateEntries();

  const day = formatDate(measuredOn, { month: "short", day: "numeric" });
  const sameDay = countEntriesOn(measuredOn);
  const message =
    sameDay > 1
      ? `Saved ${weightKg.toFixed(1)} kg. ${day} now has ${sameDay} weigh-ins; the chart uses their average.`
      : `Saved ${weightKg.toFixed(1)} kg for ${day}.`;

  return { status: "success", message };
}

export async function saveSettings(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const result = settingsSchema.safeParse({
    rollingWindowSize: readString(formData, "rollingWindowSize"),
  });

  if (!result.success) {
    return { status: "error", message: result.error.issues[0].message };
  }

  updateRollingWindowSize(result.data.rollingWindowSize);
  revalidatePath("/");

  return { status: "success", message: "Window updated." };
}

export async function saveGoal(formData: FormData): Promise<FormState> {
  const result = goalSchema.safeParse({
    weightKg: readString(formData, "weightKg"),
  });

  if (!result.success) {
    return { status: "error", message: result.error.issues[0].message };
  }

  const { weightKg } = result.data;

  // Saving the same goal again must not move its starting point.
  if (getGoal()?.weightKg !== weightKg) {
    const current = withRollingAverage(
      listWeightEntries("asc"),
      getRollingWindowSize(),
    ).at(-1);
    updateGoal({ weightKg, startKg: current?.rollingAverageKg ?? null });
    revalidatePath("/");
  }

  return { status: "success", message: "Goal saved." };
}

export async function removeGoal(): Promise<void> {
  updateGoal(null);
  revalidatePath("/");
}

export async function editWeightEntry(
  id: number,
  formData: FormData,
): Promise<FormState> {
  const entryId = entryIdSchema.safeParse(id);
  const result = parseEntry(formData);

  if (!result.success) {
    return { status: "error", message: result.error.issues[0].message };
  }

  if (
    !entryId.success ||
    !updateWeightEntry({ id: entryId.data, ...result.data })
  ) {
    return { status: "error", message: "This weigh-in no longer exists." };
  }

  revalidateEntries();

  return { status: "success", message: "Weigh-in updated." };
}

/** Returns the deleted entry so the caller can offer to undo. */
export async function removeWeightEntry(
  id: number,
): Promise<WeightEntry | null> {
  const result = entryIdSchema.safeParse(id);

  if (!result.success) {
    return null;
  }

  const deleted = deleteWeightEntry(result.data);
  revalidateEntries();

  return deleted;
}

export async function undoRemoveWeightEntry(entry: WeightEntry): Promise<void> {
  restoreWeightEntry(deletedEntrySchema.parse(entry));
  revalidateEntries();
}
