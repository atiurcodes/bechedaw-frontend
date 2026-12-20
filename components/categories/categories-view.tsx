"use client"

import * as React from "react"
import {
  AlertCircle,
  Armchair,
  BookOpen,
  Camera,
  Car,
  Package,
  Shirt,
  Smartphone,
  Sparkles,
  Tv,
  Wrench,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { CategoryCard } from "@/components/home/category-card"
import { Button } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import type { CategoryItem } from "@/types/marketplace"

// Pick a friendly icon per category name (fallback: generic package).
const ICON_RULES: readonly { match: RegExp; icon: LucideIcon }[] = [
  { match: /camera|photograph/i, icon: Camera },
  { match: /electronic|phone|laptop|computer|tech/i, icon: Smartphone },
  { match: /furniture|chair|sofa|desk/i, icon: Armchair },
  { match: /vehicle|car|bike|motor/i, icon: Car },
  { match: /book|literature|academic/i, icon: BookOpen },
  { match: /fashion|cloth|apparel|shoe|watch/i, icon: Shirt },
  { match: /appliance|tv|television|kitchen/i, icon: Tv },
  { match: /sport|tool|garden|industrial/i, icon: Wrench },
  { match: /beauty|toy|gift|decor/i, icon: Sparkles },
] as const

function categoryIcon(name: string): LucideIcon {
  return ICON_RULES.find((rule) => rule.match.test(name))?.icon ?? Package
}

export function CategoriesView() {
  const [categories, setCategories] = React.useState<CategoryItem[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<CategoryItem[]>("/api/categories")
      .then((res) => {
        if (cancelled) return
        setCategories(res.data)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to load categories."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  return (
    <main className="bg-background py-10 sm:py-14">
      <div className="container-app space-y-8">
        {/* Page Header */}
        <div className="space-y-1.5 border-b border-border pb-6">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Marketplace
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            All Categories
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Explore moderated pre-owned listings organized by category. Every
            category is curated and every listing is approved before it goes
            live.
          </p>
        </div>

        {isLoading ? (
          <div
            aria-label="Loading categories"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="card-surface h-48 animate-pulse p-6"
              >
                <div className="size-12 animate-pulse rounded-[var(--radius-button)] bg-muted" />
                <div className="mt-4 space-y-2.5">
                  <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-full animate-pulse rounded bg-muted" />
                  <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : errorMessage ? (
          <div className="card-surface flex flex-col items-center justify-center p-10 text-center">
            <AlertCircle
              className="mb-3 size-9 text-destructive"
              aria-hidden="true"
            />
            <h2 className="text-lg font-semibold text-card-foreground">
              Unable to load categories
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {errorMessage}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-5"
              onClick={() => {
                setIsLoading(true)
                setReloadKey((k) => k + 1)
              }}
            >
              Try Again
            </Button>
          </div>
        ) : categories.length === 0 ? (
          <div className="card-surface flex flex-col items-center justify-center p-10 text-center">
            <Package className="mb-3 size-10 text-primary" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-card-foreground">
              No categories yet
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Categories will appear here once the marketplace team publishes
              them.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <CategoryCard
                key={category._id}
                title={category.name}
                description={category.description}
                href={`/categories/${category._id}`}
                icon={categoryIcon(category.name)}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
