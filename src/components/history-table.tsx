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

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(new Date(`${value}T00:00:00`));
}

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
            <TableHead className="h-12 px-5">Date</TableHead>
            <TableHead className="h-12 px-5">Weight</TableHead>
            <TableHead className="h-12 px-5">Note</TableHead>
            <TableHead className="h-12 px-5 text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="px-5 py-4">
                {formatDate(entry.measuredOn)}
              </TableCell>
              <TableCell className="px-5 py-4 font-semibold">
                {entry.weightKg.toFixed(1)} kg
              </TableCell>
              <TableCell className="min-w-60 px-5 py-4 whitespace-normal">
                {entry.note || (
                  <span className="text-muted-foreground">None</span>
                )}
              </TableCell>
              <TableCell className="px-5 py-4 text-right">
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
