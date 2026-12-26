"use server";

import { revalidatePath } from "next/cache";

import {
  countEntriesOn,
  createWeightEntry,
  deleteWeightEntry,
  updateRollingWindowSize,
} from "@/db/weights";
import { formatDate } from "@/lib/dates";
import {
  entryIdSchema,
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

export async function addWeightEntry(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const result = weightEntrySchema.safeParse({
    measuredOn: readString(formData, "measuredOn"),
    weightKg: readString(formData, "weightKg"),
    note: readString(formData, "note"),
  });

  if (!result.success) {
    return { status: "error", message: result.error.issues[0].message };
  }

  const { measuredOn, weightKg } = result.data;
  createWeightEntry(result.data);
  revalidatePath("/");
  revalidatePath("/history");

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

export async function removeWeightEntry(formData: FormData): Promise<void> {
  const result = entryIdSchema.safeParse(readString(formData, "id"));

  if (!result.success) {
    return;
  }

  deleteWeightEntry(result.data);
  revalidatePath("/");
  revalidatePath("/history");
}
