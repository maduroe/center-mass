"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  createWeightEntry,
  deleteWeightEntry,
  updateRollingWindowSize,
} from "@/db/weights";
import {
  entryIdSchema,
  settingsSchema,
  weightEntrySchema,
} from "@/lib/validation";

function readString(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "");
}

export async function addWeightEntry(formData: FormData): Promise<void> {
  const result = weightEntrySchema.safeParse({
    measuredOn: readString(formData, "measuredOn"),
    weightKg: readString(formData, "weightKg"),
    note: readString(formData, "note"),
  });

  if (!result.success) {
    redirect(`/?error=${encodeURIComponent(result.error.issues[0].message)}`);
  }

  createWeightEntry(result.data);
  revalidatePath("/");
  revalidatePath("/history");
  redirect("/?saved=weight");
}

export async function saveSettings(formData: FormData): Promise<void> {
  const result = settingsSchema.safeParse({
    rollingWindowSize: readString(formData, "rollingWindowSize"),
  });

  if (!result.success) {
    redirect(`/?error=${encodeURIComponent(result.error.issues[0].message)}`);
  }

  updateRollingWindowSize(result.data.rollingWindowSize);
  revalidatePath("/");
  redirect("/?saved=settings");
}

export async function removeWeightEntry(formData: FormData): Promise<void> {
  const result = entryIdSchema.safeParse(readString(formData, "id"));

  if (!result.success) {
    redirect("/history?error=Invalid+entry");
  }

  deleteWeightEntry(result.data);
  revalidatePath("/");
  revalidatePath("/history");
}
