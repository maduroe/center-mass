"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";

import { addWeightEntry } from "@/app/actions";
import { FormMessage, initialFormState } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { WeightEntryFields } from "@/components/weight-entry-fields";

export function WeightEntryForm() {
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
      <WeightEntryFields />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" size="lg" className="w-fit" disabled={pending}>
          {pending ? "Saving…" : "Save weight"}
        </Button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
