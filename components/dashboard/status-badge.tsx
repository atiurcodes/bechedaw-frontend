import { cn } from "@/lib/utils"

const STATUS_STYLES: Record<string, string> = {
  // Order statuses
  pending: "bg-warning/10 text-warning border border-warning/20",
  confirmed: "bg-primary/10 text-primary border border-primary/20",
  shipped: "bg-blue-500/10 text-blue-500 border border-blue-500/20",
  delivered: "bg-success/10 text-success border border-success/20",
  cancelled: "bg-destructive/10 text-destructive border border-destructive/20",
  refunded: "bg-destructive/10 text-destructive border border-destructive/20",
  // Payment statuses
  paid: "bg-success/10 text-success border border-success/20",
  unpaid: "bg-muted text-muted-foreground border border-border",
  failed: "bg-destructive/10 text-destructive border border-destructive/20",
  // Listing statuses
  active: "bg-success/10 text-success border border-success/20",
  approved: "bg-success/10 text-success border border-success/20",
  rejected: "bg-destructive/10 text-destructive border border-destructive/20",
  sold: "bg-blue-500/10 text-blue-500 border border-blue-500/20",
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[var(--radius-button)] px-2 py-0.5 text-xs font-semibold capitalize",
        STATUS_STYLES[status] || "bg-muted text-muted-foreground border border-border"
      )}
    >
      {status}
    </span>
  )
}
