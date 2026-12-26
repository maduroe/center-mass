import { z } from "zod";

import { addDays, isValidIsoDate, utcToday } from "./dates";

const weightField = z.preprocess(
  (value) =>
    typeof value === "string" ? value.trim().replace(",", ".") : value,
  z.coerce
    .number("Enter your weight as a number, like 80.5.")
    .positive("Weight must be greater than zero.")
    .max(500, "Weight must be 500 kg or less."),
);

export const weightEntrySchema = z.object({
  measuredOn: z
    .string()
    .refine(isValidIsoDate, "Choose a valid measurement date.")
    // The server cannot know the user's time zone yet, so allow one day of
    // slack past UTC to cover zones that are already in tomorrow.
    .refine(
      (value) => value <= addDays(utcToday(), 1),
      "The measurement date cannot be in the future.",
    ),
  weightKg: weightField,
  note: z.string().trim().max(280, "Notes are limited to 280 characters."),
});

export const goalSchema = z.object({ weightKg: weightField });

export const settingsSchema = z.object({
  rollingWindowSize: z.coerce
    .number()
    .int("The window must be a whole number of days.")
    .min(1, "The window must be at least one day.")
    .max(365, "The window cannot exceed 365 days."),
});

export const entryIdSchema = z.coerce.number().int().positive();

// Checks only the shape: an entry saved under older, looser rules must still
// be restorable after it is deleted.
export const deletedEntrySchema = z.object({
  id: z.number().int().positive(),
  measuredOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weightKg: z.number().positive(),
  note: z.string(),
  createdAt: z.string().min(1),
});
