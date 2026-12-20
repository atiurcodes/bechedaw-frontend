"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  ChevronRight,
  PackageOpen,
  SlidersHorizontal,
} from "lucide-react"

import { ProductCard } from "@/components/listings/product-card"
import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import { mapToCardListing } from "@/lib/listing-card"
import type { CategoryItem, ListingItem } from "@/types/marketplace"
import { cn } from "@/lib/utils"

// "Cameras & Photography" → "cameras-photography" so friendly URLs from the
// home page (e.g. /categories/electronics) resolve too.
function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

interface CategoryFetchState {
  requestKey: string
  category: CategoryItem | null
  listings: ListingItem[]
  notFound: boolean
  errorMessage: string | null
}

const INITIAL_STATE: CategoryFetchState = {
  requestKey: "",
  category: null,
  listings: [],
  notFound: false,
  errorMessage: null,
}

interface CategoryListingsViewProps {
  categoryId: string
}

export function CategoryListingsView({ categoryId }: CategoryListingsViewProps) {
  const [reloadKey, setReloadKey] = React.useState(0)
  const [fetchState, setFetchState] =
    React.useState<CategoryFetchState>(INITIAL_STATE)

  const activeRequestKey = `${categoryId}|${reloadKey}`
  const isLoading = fetchState.requestKey !== activeRequestKey

  React.useEffect(() => {
    let cancelled = false

    async function load() {
      // 1) Resolve the URL segment: valid ObjectId first, friendly slug
      //    (home-page style links) as a fallback.
      let resolved: CategoryItem | null = null
      try {
        const res = await apiFetch<CategoryItem>(
          `/api/categories/${categoryId}`
        )
        resolved = res.data
      } catch {
        try {
          const list = await apiFetch<CategoryItem[]>("/api/categories")
          resolved =
            list.data.find(
              (c) => slugify(c.name) === categoryId.toLowerCase()
            ) ?? null
        } catch (err: unknown) {
          if (cancelled) return
          setFetchState({
            requestKey: activeRequestKey,
            category: null,
            listings: [],
            notFound: false,
            errorMessage:
              err instanceof Error ? err.message : "Failed to load category.",
          })
          return
        }
      }

      if (cancelled) return
      if (!resolved) {
        setFetchState({
          requestKey: activeRequestKey,
          category: null,
          listings: [],
          notFound: true,
          errorMessage: null,
        })
        return
      }

      // 2) Listings filtered by the resolved category id.
      try {
        const res = await apiFetch<ListingItem[]>(
          `/api/listings?category=${resolved._id}&limit=24`
        )
        if (cancelled) return
        setFetchState({
          requestKey: activeRequestKey,
          category: resolved,
          listings: res.data,
          notFound: false,
          errorMessage: null,
        })
      } catch (err: unknown) {
        if (cancelled) return
        setFetchState({
          requestKey: activeRequestKey,
          category: resolved,
          listings: [],
          notFound: false,
          errorMessage:
            err instanceof Error ? err.message : "Failed to load listings.",
        })
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [categoryId, activeRequestKey])

  const { category, listings, notFound, errorMessage } = fetchState

  if (notFound) {
    return (
      <main className="bg-background py-10 sm:py-14">
        <div className="container-app">
          <div className="card-surface mx-auto flex max-w-lg flex-col items-center justify-center p-10 text-center">
            <PackageOpen
              className="mb-3 size-10 text-primary"
              aria-hidden="true"
            />
            <h1 className="text-xl font-semibold text-card-foreground">
              Category not found
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              This category doesn&apos;t exist or is no longer available.
            </p>
            <Link
              href="/categories"
              className={cn(
                buttonVariants({ variant: "default", size: "default" }),
                "mt-5"
              )}
            >
              Browse all categories
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-background py-10 sm:py-14">
      <div className="container-app space-y-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-sm text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <Link
            href="/categories"
            className="transition-colors hover:text-foreground"
          >
            Categories
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <span className="font-medium text-foreground">
            {isLoading ? "…" : category?.name}
          </span>
        </nav>

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Category
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {isLoading ? "Loading…" : category?.name}
            </h1>
            {!isLoading && category && (
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {category.description}
              </p>
            )}
          </div>

          {!isLoading && category && (
            <Link
              href={`/listings?category=${category._id}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "default" }),
                "shrink-0"
              )}
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              <span>Filter these listings</span>
            </Link>
          )}
        </div>

        {isLoading ? (
          <div
            aria-label="Loading listings"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="card-surface overflow-hidden p-4">
                <div className="aspect-[4/3] w-full animate-pulse rounded-[var(--radius-button)] bg-muted" />
                <div className="mt-4 space-y-2.5">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-5 w-1/3 animate-pulse rounded bg-muted" />
                  <div className="h-9 w-full animate-pulse rounded-[var(--radius-button)] bg-muted" />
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
              Unable to load listings
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {errorMessage}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-5"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              Try Again
            </Button>
          </div>
        ) : listings.length === 0 ? (
          <div className="card-surface flex flex-col items-center justify-center p-10 text-center">
            <PackageOpen
              className="mb-3 size-10 text-primary"
              aria-hidden="true"
            />
            <h2 className="text-lg font-semibold text-card-foreground">
              No listings in this category yet
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Be the first to sell here — or browse the rest of the marketplace
              while new listings arrive.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/listings"
                className={cn(
                  buttonVariants({ variant: "outline", size: "default" })
                )}
              >
                Browse all listings
              </Link>
              <Link
                href="/become-seller"
                className={cn(
                  buttonVariants({ variant: "default", size: "default" })
                )}
              >
                Start Selling
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {listings.length}
              </span>{" "}
              approved listing{listings.length === 1 ? "" : "s"}
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((item) => (
                <ProductCard
                  key={item._id}
                  listing={mapToCardListing(item)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  )
}
