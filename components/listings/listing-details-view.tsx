"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Eye,
  Heart,
  Lock,
  MapPin,
  ShoppingBag,
  Star,
  Tag,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import type { BackendCondition, ListingItem } from "@/types/marketplace"

const CONDITION_LABELS: Record<BackendCondition, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
}

interface ReviewItem {
  _id: string
  rating: number
  comment: string
  createdAt: string
  reviewerId?: { name?: string } | string
}

interface ListingDetailsViewProps {
  listingId: string
}

export function ListingDetailsView({ listingId }: ListingDetailsViewProps) {
  const router = useRouter()
  const { data: session } = useSession()

  const [listing, setListing] = React.useState<ListingItem | null>(null)
  const [reviews, setReviews] = React.useState<ReviewItem[]>([])
  const [selectedImage, setSelectedImage] = React.useState(0)
  const [wishlisted, setWishlisted] = React.useState(false)
  const [wishlistNotice, setWishlistNotice] = React.useState<string | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    Promise.allSettled([
      apiFetch<ListingItem>(`/api/listings/${listingId}`),
      apiFetch<ReviewItem[]>(`/api/reviews/listing/${listingId}`),
    ])
      .then(([listingResult, reviewsResult]) => {
        if (cancelled) return

        if (listingResult.status === "fulfilled") {
          setListing(listingResult.value.data)
          setErrorMessage(null)
        } else {
          const err = listingResult.reason
          setErrorMessage(
            err instanceof Error ? err.message : "Listing not found."
          )
        }

        if (reviewsResult.status === "fulfilled") {
          setReviews(reviewsResult.value.data)
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [listingId])

  async function handleWishlistToggle() {
    setWishlistNotice(null)
    if (!session?.user) {
      router.push("/login")
      return
    }

    try {
      await apiFetch(`/api/users/wishlist/${listingId}`, {
        method: "POST",
        requireAuth: true,
      })
      setWishlisted((prev) => !prev)
      setWishlistNotice(
        wishlisted ? "Removed from wishlist." : "Saved to your wishlist."
      )
    } catch (err: unknown) {
      setWishlistNotice(
        err instanceof Error
          ? err.message
          : "Wishlist action could not be completed."
      )
    }
  }

  if (isLoading) {
    return (
      <main className="bg-background py-10 sm:py-14">
        <div className="container-app space-y-8">
          <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="aspect-[4/3] animate-pulse rounded-[var(--radius-card)] bg-muted lg:col-span-7" />
            <div className="card-surface space-y-4 p-6 lg:col-span-5">
              <div className="h-7 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-8 w-1/3 animate-pulse rounded bg-muted" />
              <div className="h-24 w-full animate-pulse rounded bg-muted" />
              <div className="h-11 w-full animate-pulse rounded-[var(--radius-button)] bg-muted" />
            </div>
          </div>
        </div>
      </main>
    )
  }

  if (errorMessage || !listing) {
    return (
      <main className="bg-background py-16 sm:py-24">
        <div className="container-app">
          <div className="card-surface mx-auto max-w-lg p-8 text-center shadow-md">
            <AlertCircle
              className="mx-auto mb-3 size-10 text-destructive"
              aria-hidden="true"
            />
            <h1 className="text-2xl font-bold text-card-foreground">
              Listing Unavailable
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {errorMessage || "This listing could not be found."}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/listings"
                className={buttonVariants({ variant: "default" })}
              >
                Browse Listings
              </Link>
              <Link
                href="/"
                className={buttonVariants({ variant: "outline" })}
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const images =
    listing.images.length > 0
      ? listing.images
      : ["/images/listings/camera.svg"]
  const activeImage = images[selectedImage] || images[0]
  const categoryName =
    typeof listing.categoryId === "object" && listing.categoryId !== null
      ? listing.categoryId.name
      : "Marketplace"
  const isSold = listing.status === "sold"
  const formattedDate = new Date(listing.createdAt).toLocaleDateString(
    "en-BD",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  )

  return (
    <main className="bg-background py-10 sm:py-14">
      <div className="container-app space-y-10">
        {/* Back Link */}
        <div>
          <Link
            href="/listings"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to Browse Listings</span>
          </Link>
        </div>

        {/* Main Product Grid */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Gallery */}
          <div className="space-y-4 lg:col-span-7">
            <div className="card-surface relative aspect-[4/3] w-full overflow-hidden bg-secondary">
              <Image
                src={activeImage}
                alt={listing.title}
                fill
                unoptimized
                className="object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={cn(
                      "relative aspect-[4/3] overflow-hidden rounded-[var(--radius-button)] border bg-secondary transition-all",
                      selectedImage === idx
                        ? "border-primary ring-2 ring-primary/40"
                        : "border-border opacity-75 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={imgUrl}
                      alt={`${listing.title} thumbnail ${idx + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Summary & Actions */}
          <div className="space-y-6 lg:col-span-5">
            <div className="card-surface space-y-5 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-button)] border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground">
                  <Tag className="size-3.5 text-primary" aria-hidden="true" />
                  {categoryName}
                </span>
                <span className="rounded-[var(--radius-button)] border border-primary/20 bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
                  {CONDITION_LABELS[listing.condition] ?? listing.condition}
                </span>
                {isSold && (
                  <span className="rounded-[var(--radius-button)] bg-destructive px-2.5 py-1 text-xs font-semibold text-destructive-foreground">
                    Sold
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">
                  {listing.title}
                </h1>
                <p className="text-3xl font-bold tracking-tight text-primary">
                  ৳{listing.price.toLocaleString("en-BD")}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-y border-border py-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPin className="size-4 text-primary" aria-hidden="true" />
                  <span>{listing.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="size-4 text-primary" aria-hidden="true" />
                  <span>Posted {formattedDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="size-4 text-primary" aria-hidden="true" />
                  <span>{listing.views} views</span>
                </div>
                <div className="flex items-center gap-2">
                  <BadgeCheck
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>Verified Seller</span>
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-card-foreground">
                  Description
                </h2>
                <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                  {listing.description}
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                {isSold ? (
                  <Button disabled size="lg" className="w-full sm:flex-1">
                    Item Sold
                  </Button>
                ) : (
                  <Link
                    href={`/checkout/${listing._id}`}
                    className={cn(
                      buttonVariants({ variant: "default", size: "lg" }),
                      "w-full gap-2 font-semibold sm:flex-1"
                    )}
                  >
                    <ShoppingBag className="size-4" aria-hidden="true" />
                    <span>Buy Now</span>
                  </Link>
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleWishlistToggle}
                  className="gap-2"
                >
                  <Heart
                    className={cn(
                      "size-4",
                      wishlisted && "fill-primary text-primary"
                    )}
                    aria-hidden="true"
                  />
                  <span>{wishlisted ? "Saved" : "Save"}</span>
                </Button>
              </div>

              {wishlistNotice && (
                <p
                  role="status"
                  className="rounded-[var(--radius-button)] border border-border bg-accent px-3 py-2 text-xs font-medium text-accent-foreground"
                >
                  {wishlistNotice}
                </p>
              )}

              <div className="flex items-center gap-2.5 rounded-[var(--radius-button)] border border-border bg-background px-4 py-3 text-xs text-muted-foreground">
                <Lock
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  Protected online payment via Stripe. Reviews can be submitted
                  after delivery.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section
          aria-labelledby="listing-reviews-heading"
          className="card-surface p-6"
        >
          <h2
            id="listing-reviews-heading"
            className="text-lg font-semibold text-card-foreground"
          >
            Buyer Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No reviews have been posted for this listing yet.
            </p>
          ) : (
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {reviews.map((review) => {
                const reviewerName =
                  typeof review.reviewerId === "object" &&
                  review.reviewerId?.name
                    ? review.reviewerId.name
                    : "Verified Buyer"

                return (
                  <li
                    key={review._id}
                    className="rounded-[var(--radius-button)] border border-border bg-background p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {reviewerName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-warning">
                        <Star
                          className="size-3.5 fill-current"
                          aria-hidden="true"
                        />
                        {review.rating}/5
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {review.comment}
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
