import { z } from "zod";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export const weightEntrySchema = z.object({
  measuredOn: z
    .string()
    .regex(datePattern, "Choose a valid measurement date."),
  weightKg: z.preprocess(
    (value) =>
      typeof value === "string" ? value.trim().replace(",", ".") : value,
    z.coerce
      .number()
      .positive("Weight must be greater than zero.")
      .max(500, "Weight must be 500 kg or less."),
  ),
  note: z.string().trim().max(280, "Notes are limited to 280 characters."),
});

export const settingsSchema = z.object({
  rollingWindowSize: z.coerce
    .number()
    .int()
    .min(1, "The window must contain at least one entry.")
    .max(365, "The window cannot exceed 365 entries."),
});

export const entryIdSchema = z.coerce.number().int().positive();
