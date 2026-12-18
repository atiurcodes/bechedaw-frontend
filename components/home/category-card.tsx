import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

export interface CategoryCardProps {
  title: string
  description: string
  href: string
  icon: LucideIcon
  className?: string
}

export function CategoryCard({
  title,
  description,
  href,
  icon: Icon,
  className,
}: CategoryCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex h-full flex-col justify-between rounded-[var(--radius-card)] border border-border bg-background p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-card hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-12 items-center justify-center rounded-[var(--radius-button)] border border-primary/15 bg-accent text-accent-foreground transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <ArrowUpRight
            className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-semibold tracking-tight text-foreground">
            {title}
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-primary">
        Browse {title}
      </span>
    </Link>
  )
}
