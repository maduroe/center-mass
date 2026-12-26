"use client";

import { useState, useTransition } from "react";
import { Scale } from "lucide-react";

import { removeWeightEntry, undoRemoveWeightEntry } from "@/app/actions";
import { EditEntryDialog } from "@/components/edit-entry-dialog";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UndoDeleteNotice } from "@/components/undo-delete-notice";
import type { WeightEntry } from "@/db/weights";
import { formatDate } from "@/lib/dates";

const connectionError = "That didn't work. Check your connection and try again.";

export function HistoryTable({ entries }: { entries: WeightEntry[] }) {
  // Deleted during this visit, most recent last. Undo works back through them.
  const [deleted, setDeleted] = useState<WeightEntry[]>([]);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function handleDelete(id: number) {
    setError("");
    startTransition(async () => {
      try {
        const entry = await removeWeightEntry(id);

        if (entry) {
          setDeleted((current) => [...current, entry]);
        }
      } catch {
        setError(connectionError);
      }
    });
  }

  function handleUndo() {
    const entry = deleted.at(-1);

    if (!entry) {
      return;
    }

    setError("");
    startTransition(async () => {
      try {
        await undoRemoveWeightEntry(entry);
        setDeleted((current) => current.filter(({ id }) => id !== entry.id));
      } catch {
        setError(connectionError);
      }
    });
  }

  function handleDismiss() {
    setDeleted([]);
    setError("");
  }

  return (
    <>
      <EntryRows entries={entries} pending={pending} onDelete={handleDelete} />
      <UndoDeleteNotice
        entry={deleted.at(-1)}
        error={error}
        pending={pending}
        onUndo={handleUndo}
        onDismiss={handleDismiss}
      />
    </>
  );
}

function EntryRows({
  entries,
  pending,
  onDelete,
}: {
  entries: WeightEntry[];
  pending: boolean;
  onDelete: (id: number) => void;
}) {
  if (entries.length === 0) {
    return (
      <Empty className="min-h-80">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Scale />
          </EmptyMedia>
          <EmptyTitle>No weigh-ins yet</EmptyTitle>
          <EmptyDescription>
            Add your first measurement from the dashboard.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Table>
        <TableHeader className="bg-muted/45">
          <TableRow>
            <TableHead className="h-12 px-3 sm:px-5">Date</TableHead>
            <TableHead className="h-12 px-3 sm:px-5">Weight</TableHead>
            <TableHead className="hidden h-12 px-5 sm:table-cell">Note</TableHead>
            <TableHead className="h-12 px-3 text-right sm:px-5">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="px-3 py-4 whitespace-normal sm:px-5">
                {formatDate(entry.measuredOn, { dateStyle: "medium" })}
                {entry.note && (
                  <span className="mt-1 block text-xs text-muted-foreground sm:hidden">
                    {entry.note}
                  </span>
                )}
              </TableCell>
              <TableCell className="px-3 py-4 font-semibold sm:px-5">
                {entry.weightKg.toFixed(1)} kg
              </TableCell>
              <TableCell className="hidden min-w-60 px-5 py-4 whitespace-normal sm:table-cell">
                {entry.note || (
                  <span className="text-muted-foreground">None</span>
                )}
              </TableCell>
              <TableCell className="px-3 py-4 text-right sm:px-5">
                <div className="flex justify-end gap-1">
                  <EditEntryDialog entry={entry}>
                    <Button variant="ghost" size="sm">
                      Edit
                    </Button>
                  </EditEntryDialog>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    onClick={() => onDelete(entry.id)}
                  >
                    Delete
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
  );
}
