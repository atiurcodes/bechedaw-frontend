import { cn } from "@/lib/utils"

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  accent?: "primary" | "success" | "warning" | "destructive" | "muted"
  subtitle?: string
  className?: string
}

const ACCENT_STYLES: Record<string, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  destructive: "bg-destructive/10 text-destructive",
  muted: "bg-muted text-muted-foreground",
}

export function StatCard({
  title,
  value,
  icon,
  accent = "primary",
  subtitle,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "card-surface group flex flex-col justify-between gap-4 p-5 transition-shadow hover:shadow-[var(--shadow-elevated)]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {title}
          </p>
          <p className="text-2xl font-bold tracking-tight text-card-foreground tabular-nums">
            {value}
          </p>
        </div>
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-button)] transition-transform group-hover:scale-105",
            ACCENT_STYLES[accent]
          )}
        >
          {icon}
        </div>
      </div>
      {subtitle && (
        <p className="border-t border-border pt-3 text-xs text-muted-foreground">
          {subtitle}
        </p>
      )}
    </div>
  )
}
