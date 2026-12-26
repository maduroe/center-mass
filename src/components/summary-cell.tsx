import { cn } from "@/lib/utils";

/** One labelled figure in the dashboard summary. */
export function SummaryCell({
  label,
  value,
  action,
  className,
  children,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("relative p-4 sm:p-5", className)}>
      <span className="text-xs text-muted-foreground">{label}</span>
      <strong className="mt-2 block whitespace-nowrap text-lg">{value}</strong>
      {children && (
        <span className="mt-1 block text-xs text-pretty text-muted-foreground">
          {children}
        </span>
      )}
      {action && <div className="absolute top-2 right-2">{action}</div>}
    </div>
  );
}
