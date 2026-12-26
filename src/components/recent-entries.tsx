import { ArrowDownRight, ArrowRight, ArrowUpRight, Pencil } from "lucide-react";

import { EditEntryDialog } from "@/components/edit-entry-dialog";
import { Button } from "@/components/ui/button";
import type { WeightEntry } from "@/db/weights";
import { formatDate } from "@/lib/dates";
import { formatChange, roundKg } from "@/lib/format-weight";
import { recentWithChange } from "@/lib/recent-entries";

function Change({ changeKg }: { changeKg: number | null }) {
  if (changeKg === null) {
    return <span className="text-xs text-muted-foreground">First entry</span>;
  }

  const rounded = roundKg(changeKg);

  if (rounded === 0) {
    return (
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        <ArrowRight className="size-3.5" aria-hidden="true" />
        No change
      </span>
    );
  }

  const Icon = rounded > 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
      <Icon className="size-3.5" aria-hidden="true" />
      {formatChange(changeKg)}
    </span>
  );
}

export function RecentEntries({
  entries,
  count = 5,
}: {
  /** All weigh-ins, oldest first. */
  entries: WeightEntry[];
  count?: number;
}) {
  const recent = recentWithChange(entries, count);

  if (recent.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Your latest weigh-ins will show up here.
      </p>
    );
  }

  const newestYear = recent[0].measuredOn.slice(0, 4);

  return (
    <ul className="divide-y">
      {recent.map((entry) => (
        <li
          key={entry.id}
          className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
        >
          <div className="min-w-0">
            <p className="text-sm font-medium">
              {formatDate(entry.measuredOn, {
                weekday: "short",
                month: "short",
                day: "numeric",
                year:
                  entry.measuredOn.slice(0, 4) === newestYear
                    ? undefined
                    : "numeric",
              })}
            </p>
            {entry.note && (
              <p className="truncate text-xs text-muted-foreground">
                {entry.note}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex flex-col items-end gap-0.5">
              <span className="text-sm font-semibold tabular-nums">
                {entry.weightKg.toFixed(1)} kg
              </span>
              <Change changeKg={entry.changeKg} />
            </div>
            <EditEntryDialog entry={entry}>
              <Button
                variant="ghost"
                size="icon"
                className="-mr-2 text-muted-foreground"
                aria-label={`Edit weigh-in from ${formatDate(entry.measuredOn, { month: "long", day: "numeric" })}`}
              >
                <Pencil />
              </Button>
            </EditEntryDialog>
          </div>
        </li>
      ))}
    </ul>
  );
}
