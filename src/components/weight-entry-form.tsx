"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";

import { addWeightEntry } from "@/app/actions";
import { FormMessage, initialFormState } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToday } from "@/lib/use-today";

export function WeightEntryForm() {
  const today = useToday();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    addWeightEntry,
    initialFormState,
  );

  // Clear the fields only after a successful save, so a rejected entry keeps
  // what was typed.
  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="measuredOn">Date</Label>
          <Input
            id="measuredOn"
            name="measuredOn"
            type="date"
            defaultValue={today}
            max={today}
            className="h-10"
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="weightKg">Weight (kg)</Label>
          <Input
            id="weightKg"
            name="weightKg"
            type="text"
            inputMode="decimal"
            pattern="[0-9]+([.,][0-9]+)?"
            title="A number like 80.5 or 80,5"
            placeholder="80.5"
            className="h-10"
            required
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="note">
          Note <span className="font-normal text-muted-foreground">Optional</span>
        </Label>
        <Input
          id="note"
          name="note"
          type="text"
          maxLength={280}
          placeholder="After breakfast, post-workout, etc."
          className="h-10"
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" size="lg" className="w-fit" disabled={pending}>
          {pending ? "Saving…" : "Save weight"}
        </Button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
