"use client";

import { startTransition, useActionState } from "react";

import { saveSettings } from "@/app/actions";
import { FormMessage, initialFormState } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SettingsForm({ windowSize }: { windowSize: number }) {
  const [state, formAction, pending] = useActionState(
    saveSettings,
    initialFormState,
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-2">
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-end">
        <div className="grid flex-1 gap-2">
          <Label htmlFor="rollingWindowSize">Rolling window</Label>
          <div className="relative">
            <Input
              id="rollingWindowSize"
              name="rollingWindowSize"
              type="number"
              min="1"
              max="365"
              defaultValue={windowSize}
              className="h-10 pr-16"
              required
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
              days
            </span>
          </div>
        </div>
        <Button variant="secondary" size="lg" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Update"}
        </Button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
