"use client";

import { useId, useState, useTransition } from "react";

import { type FormState, removeGoal, saveGoal } from "@/app/actions";
import { FormMessage, initialFormState } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Goal } from "@/lib/goal";

/** Wraps a button that opens a form for setting, changing or removing the goal. */
export function GoalDialog({
  goal,
  children,
}: {
  goal: Goal | null;
  children: React.ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<FormState>(initialFormState);
  const [pending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    setState(initialFormState);
  }

  function run(action: () => Promise<FormState | void>) {
    startTransition(async () => {
      try {
        const result = await action();

        if (result?.status === "error") {
          setState(result);
        } else {
          setOpen(false);
        }
      } catch {
        setState({
          status: "error",
          message: "Could not save. Check your connection and try again.",
        });
      }
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    run(() => saveGoal(formData));
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-sm" aria-describedby={undefined}>
        <DialogTitle>{goal ? "Edit goal" : "Set a goal"}</DialogTitle>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor={id}>Goal weight (kg)</Label>
            <Input
              id={id}
              name="weightKg"
              type="text"
              inputMode="decimal"
              pattern="[0-9]+([.,][0-9]+)?"
              title="A number like 80.5 or 80,5"
              defaultValue={goal?.weightKg}
              className="h-10"
              required
            />
          </div>
          <FormMessage state={state} />
          <div className="flex justify-end gap-2">
            {goal && (
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="mr-auto -ml-2.5 text-destructive hover:text-destructive"
                disabled={pending}
                onClick={() => run(removeGoal)}
              >
                Remove goal
              </Button>
            )}
            <DialogClose asChild>
              <Button type="button" variant="ghost" size="lg">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" size="lg" disabled={pending}>
              {pending ? "Saving…" : "Save goal"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
