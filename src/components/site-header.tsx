import Link from "next/link";

import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="flex min-h-20 items-center justify-between gap-6 border-b">
      <Link className="flex items-center gap-3" href="/">
        <span
          className="grid size-10 place-items-center rounded-xl bg-primary font-mono text-xs font-bold text-primary-foreground shadow-sm"
          aria-hidden="true"
        >
          CM
        </span>
        <span>
          <strong className="block text-sm font-semibold">Center Mass</strong>
          <small className="hidden text-xs text-muted-foreground sm:block">
            Rolling weight average
          </small>
        </span>
      </Link>

      <nav className="flex items-center" aria-label="Main navigation">
        <Button variant="ghost" asChild>
          <Link href="/">Dashboard</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/history">History</Link>
        </Button>
      </nav>
    </header>
  );
}
