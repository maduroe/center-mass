"use client";

import { useState, useTransition } from "react";

import { editWeightEntry, type FormState } from "@/app/actions";
import { FormMessage, initialFormState } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { WeightEntryFields } from "@/components/weight-entry-fields";
import type { WeightEntry } from "@/db/weights";

/** Wraps a button that opens a form for correcting a saved weigh-in. */
export function EditEntryDialog({
  entry,
  children,
}: {
  entry: WeightEntry;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<FormState>(initialFormState);
  const [pending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    setState(initialFormState);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      try {
        const result = await editWeightEntry(entry.id, formData);

        if (result.status === "success") {
          setOpen(false);
        } else {
          setState(result);
        }
      } catch {
        setState({
          status: "error",
          message: "Could not save. Check your connection and try again.",
        });
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>Edit weigh-in</DialogTitle>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <WeightEntryFields entry={entry} />
          <FormMessage state={state} />
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button type="button" variant="ghost" size="lg">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" size="lg" disabled={pending}>
              {pending ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
