import { Scale } from "lucide-react";

import { removeWeightEntry } from "@/app/actions";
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
import type { WeightEntry } from "@/db/weights";
import { formatDate } from "@/lib/dates";

export function HistoryTable({ entries }: { entries: WeightEntry[] }) {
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
                <form action={removeWeightEntry}>
                  <input type="hidden" name="id" value={entry.id} />
                  <Button variant="ghost" size="sm" type="submit">
                    Delete
                  </Button>
                </form>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
  );
}
