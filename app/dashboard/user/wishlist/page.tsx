"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MapPin, Trash2 } from "lucide-react"

import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { buttonVariants } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"
import { cn } from "@/lib/utils"
import type { ListingItem } from "@/types/marketplace"

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

export default function WishlistPage() {
  const router = useRouter()
  const [items, setItems] = React.useState<ListingItem[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [reloadKey, setReloadKey] = React.useState(0)
  const [removingId, setRemovingId] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<ListingItem[]>("/api/users/wishlist", {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setItems(res.data)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load wishlist."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  async function handleRemove(listingId: string) {
    setRemovingId(listingId)
    setNotice(null)
    try {
      const res = await apiFetch<{ wishlisted: boolean }>(
        `/api/users/wishlist/${listingId}`,
        { method: "POST", requireAuth: true }
      )
      if (!res.data.wishlisted) {
        setItems((prev) => prev.filter((i) => i._id !== listingId))
        setNotice("Removed from wishlist.")
      }
    } catch (err: unknown) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : "Could not update wishlist."
      )
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Wishlist"
        description="Listings you've saved for later."
      />

      {notice && (
        <p
          role="status"
          className="rounded-[var(--radius-button)] border border-border bg-accent px-4 py-3 text-sm font-medium text-accent-foreground"
        >
          {notice}
        </p>
      )}

      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : errorMessage ? (
        <ErrorState
          message={errorMessage}
          onRetry={() => {
            setErrorMessage(null)
            setIsLoading(true)
            setReloadKey((k) => k + 1)
          }}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart on any listing to save it here."
          actionLabel="Browse Listings"
          onAction={() => router.push("/listings")}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((listing) => (
            <div
              key={listing._id}
              className="card-surface group flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-secondary">
                <Image
                  src={
                    listing.images[0] || "/images/listings/camera.svg"
                  }
                  alt={listing.title}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <button
                  type="button"
                  onClick={() => handleRemove(listing._id)}
                  disabled={removingId === listing._id}
                  aria-label="Remove from wishlist"
                  className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-card/95 text-destructive shadow-sm backdrop-blur-xs transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div className="space-y-1.5">
                  <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-card-foreground">
                    <Link
                      href={`/listings/${listing._id}`}
                      className="hover:text-primary"
                    >
                      {listing.title}
                    </Link>
                  </h3>
                  <p className="text-lg font-bold text-primary tabular-nums">
                    {formatBdt(listing.price)}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {listing.location}
                  </p>
                </div>

                <Link
                  href={`/listings/${listing._id}`}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "w-full"
                  )}
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
