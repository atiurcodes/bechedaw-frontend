import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export interface TrustFeatureCardProps {
  title: string
  description: string
  icon: LucideIcon
  className?: string
}

export function TrustFeatureCard({
  title,
  description,
  icon: Icon,
  className,
}: TrustFeatureCardProps) {
  return (
    <article
      className={cn(
        "card-surface group flex h-full flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md",
        className
      )}
    >
      <div className="space-y-4">
        <span className="flex size-12 items-center justify-center rounded-[var(--radius-button)] border border-primary/15 bg-accent text-accent-foreground transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <div className="space-y-2">
          <h3 className="text-base font-semibold tracking-tight text-card-foreground">
            {title}
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
    </article>
  )
}
