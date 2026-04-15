import { cn } from "@/lib/utils";

const badgeClasses: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-700 ring-green-200",
  PENDING: "bg-yellow-100 text-yellow-700 ring-yellow-200",
  CANCELED: "bg-red-100 text-red-700 ring-red-200",
  PAST_DUE: "bg-orange-100 text-orange-700 ring-orange-200",
  COMPLETED: "bg-green-100 text-green-700 ring-green-200"
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1",
        badgeClasses[status] ?? "bg-slate-100 text-slate-700 ring-slate-200"
      )}
    >
      {status.replace("_", " ")}
    </span>
  );
}
