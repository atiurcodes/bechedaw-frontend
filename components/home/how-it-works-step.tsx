import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export interface HowItWorksStepProps {
  stepNumber: string
  title: string
  description: string
  icon: LucideIcon
  className?: string
}

export function HowItWorksStep({
  stepNumber,
  title,
  description,
  icon: Icon,
  className,
}: HowItWorksStepProps) {
  return (
    <article
      className={cn(
        "group relative z-10 flex h-full flex-col rounded-[var(--radius-card)] border border-border bg-background p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-card hover:shadow-md sm:p-7",
        className
      )}
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <span className="flex size-12 items-center justify-center rounded-[var(--radius-button)] border border-primary/15 bg-accent text-accent-foreground transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs font-semibold text-primary shadow-xs">
          Step {stepNumber}
        </span>
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
    </article>
  )
}
