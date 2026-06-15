import type { Metadata } from "next";
import Link from "next/link";

import { HistoryTable } from "@/components/history-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { listWeightEntries } from "@/db/weights";

export const metadata: Metadata = {
  title: "History",
};

export const dynamic = "force-dynamic";

export default function HistoryPage() {
  const entries = listWeightEntries("desc");

  return (
    <div className="grid gap-7 py-10 sm:py-14">
      <section className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            All measurements
          </p>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] sm:text-6xl">
            Weight history
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            {entries.length} {entries.length === 1 ? "entry" : "entries"}, newest
            first.
          </p>
        </div>
        <Button size="lg" asChild>
          <Link href="/">Add weigh-in</Link>
        </Button>
      </section>

      <Card className="py-0 shadow-lg shadow-primary/5">
        <CardContent className="px-0">
          <HistoryTable entries={entries} />
        </CardContent>
      </Card>
    </div>
  );
}
