import { CircleCheck, TriangleAlert } from "lucide-react";

import type { FormState } from "@/app/actions";
import { cn } from "@/lib/utils";

export const initialFormState: FormState = { status: "idle", message: "" };

export function FormMessage({ state }: { state: FormState }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={cn(
        "flex min-h-5 items-center gap-1.5 text-sm",
        state.status === "error" ? "text-destructive" : "text-primary",
      )}
    >
      {state.status === "error" && <TriangleAlert className="size-4 shrink-0" />}
      {state.status === "success" && <CircleCheck className="size-4 shrink-0" />}
      {state.message}
    </p>
  );
}
