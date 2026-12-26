import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { WeightEntry } from "@/db/weights";
import { formatDate } from "@/lib/dates";

/** Offers to bring back the most recently deleted weigh-in. */
export function UndoDeleteNotice({
  entry,
  error,
  pending,
  onUndo,
  onDismiss,
}: {
  entry: WeightEntry | undefined;
  error: string;
  pending: boolean;
  onUndo: () => void;
  onDismiss: () => void;
}) {
  return (
    // Always mounted, so screen readers announce the message when it appears.
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-40 mx-auto max-w-md"
    >
      {(entry || error) && (
        <div className="pointer-events-auto flex items-center gap-2 rounded-xl bg-foreground py-2 pr-2 pl-4 text-sm text-background shadow-lg">
          <p className="min-w-0 flex-1">
            {error ||
              (entry &&
                `Deleted ${entry.weightKg.toFixed(1)} kg from ${formatDate(entry.measuredOn, { month: "short", day: "numeric" })}.`)}
          </p>
          {entry && (
            <Button
              variant="secondary"
              onClick={onUndo}
              disabled={pending}
            >
              Undo
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onDismiss}
            className="hover:bg-background/15 hover:text-background"
          >
            <X />
            <span className="sr-only">Dismiss</span>
          </Button>
        </div>
      )}
    </div>
  );
}
