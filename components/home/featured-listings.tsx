"use client"

import * as React from "react"
import Link from "next/link"
import { AlertCircle, ArrowRight, PackageOpen, Sparkles } from "lucide-react"

import { ProductCard } from "@/components/listings/product-card"
import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import { mapToCardListing } from "@/lib/listing-card"
import type { ListingItem } from "@/types/marketplace"
import { cn } from "@/lib/utils"

const FEATURED_LIMIT = 6

// Dynamic "Featured Listings" section — pulls isFeatured listings from the
// API with a skeleton while loading and a friendly empty state when none
// are featured yet (spec: home page Featured Listings).
export function FeaturedListings() {
  const [listings, setListings] = React.useState<ListingItem[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<ListingItem[]>("/api/listings/featured")
      .then((res) => {
        if (cancelled) return
        setListings(res.data.slice(0, FEATURED_LIMIT))
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load featured listings."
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
    <section
      aria-labelledby="featured-listings-heading"
      className="border-b border-border bg-background py-14 sm:py-20"
    >
      <div className="container-app space-y-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Editor&apos;s Picks
            </p>
            <h2
              id="featured-listings-heading"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Featured Listings
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Hand-picked, admin-approved listings our community keeps coming
              back to.
            </p>
          </div>

          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "shrink-0"
            )}
          >
            View All Listings
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div
            aria-label="Loading featured listings"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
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
            <h3 className="text-lg font-semibold text-card-foreground">
              Unable to load featured listings
            </h3>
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
        ) : listings.length === 0 ? (
          <div className="card-surface flex flex-col items-center justify-center p-10 text-center">
            <Sparkles className="mb-3 size-10 text-primary" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-card-foreground">
              No featured listings yet
            </h3>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Approved listings marked as featured will appear here. Browse
              everything currently available while new picks arrive.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/listings"
                className={cn(
                  buttonVariants({ variant: "default", size: "default" })
                )}
              >
                <PackageOpen className="size-4" aria-hidden="true" />
                Browse All Listings
              </Link>
              <Link
                href="/become-seller"
                className={cn(
                  buttonVariants({ variant: "outline", size: "default" })
                )}
              >
                Start Selling
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <ProductCard key={item._id} listing={mapToCardListing(item)} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
