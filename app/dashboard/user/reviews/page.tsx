"use client"

import * as React from "react"
import { Star } from "lucide-react"

import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { Button } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"

interface Review {
  _id: string
  orderId?: string
  rating: number
  comment: string
  createdAt: string
  listingId: { title: string } | null
}

interface Order {
  _id: string
  status: string
  createdAt: string
  listingId: { title: string } | null
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function StarRating({
  value,
  onChange,
  readOnly = false,
}: {
  value: number
  onChange?: (v: number) => void
  readOnly?: boolean
}) {
  return (
    <div className="flex items-center gap-1" role="group">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(n)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className={readOnly ? "cursor-default" : "cursor-pointer"}
        >
          <Star
            className={
              n <= value
                ? "size-5 fill-current text-warning"
                : "size-5 text-border"
            }
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  )
}

export default function MyReviewsPage() {
  const [reviews, setReviews] = React.useState<Review[]>([])
  const [orders, setOrders] = React.useState<Order[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [reloadKey, setReloadKey] = React.useState(0)

  const [activeOrderId, setActiveOrderId] = React.useState<string | null>(
    null
  )
  const [rating, setRating] = React.useState(5)
  const [comment, setComment] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    Promise.allSettled([
      apiFetch<Review[]>("/api/reviews/mine", { requireAuth: true }),
      apiFetch<Order[]>("/api/orders/my-orders", { requireAuth: true }),
    ])
      .then(([reviewsResult, ordersResult]) => {
        if (cancelled) return

        if (reviewsResult.status === "fulfilled") {
          setReviews(reviewsResult.value.data)
          setErrorMessage(null)
        } else {
          setErrorMessage(
            reviewsResult.reason instanceof Error
              ? reviewsResult.reason.message
              : "Failed to load reviews."
          )
        }

        if (ordersResult.status === "fulfilled") {
          setOrders(ordersResult.value.data)
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  // Delivered orders that don't have a review yet
  const reviewedOrderIds = new Set(
    reviews.map((r) => r.orderId).filter(Boolean)
  )
  const pendingReviewOrders = orders.filter(
    (o) => o.status === "delivered" && !reviewedOrderIds.has(o._id)
  )

  async function handleSubmitReview(orderId: string) {
    if (comment.trim().length < 3) {
      setFormError("Comment must be at least 3 characters.")
      return
    }

    setSubmitting(true)
    setFormError(null)

    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        body: { orderId, rating, comment: comment.trim() },
        requireAuth: true,
      })
      setNotice("Review submitted successfully!")
      setActiveOrderId(null)
      setComment("")
      setRating(5)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : "Could not submit review."
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="My Reviews" />
        <TableSkeleton rows={4} />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="My Reviews" />
        <ErrorState
          message={errorMessage}
          onRetry={() => {
            setErrorMessage(null)
            setIsLoading(true)
            setReloadKey((k) => k + 1)
          }}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Reviews"
        description="Reviews you've submitted and orders ready to review."
      />

      {notice && (
        <p
          role="status"
          className="rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success"
        >
          {notice}
        </p>
      )}

      {/* Ready to review */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">
          Ready to Review ({pendingReviewOrders.length})
        </h2>

        {pendingReviewOrders.length === 0 ? (
          <EmptyState
            title="No orders to review"
            description="Once an order is delivered, you can review it here."
          />
        ) : (
          <ul className="space-y-3">
            {pendingReviewOrders.map((order) => (
              <li key={order._id} className="card-surface p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-card-foreground">
                      {order.listingId?.title || "Listing"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Delivered order ·{" "}
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={
                      activeOrderId === order._id
                        ? "outline"
                        : "default"
                    }
                    onClick={() => {
                      setActiveOrderId(
                        activeOrderId === order._id
                          ? null
                          : order._id
                      )
                      setFormError(null)
                      setComment("")
                      setRating(5)
                    }}
                  >
                    {activeOrderId === order._id
                      ? "Cancel"
                      : "Leave a Review"}
                  </Button>
                </div>

                {activeOrderId === order._id && (
                  <div className="mt-4 space-y-3 border-t border-border pt-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">
                        Rating
                      </label>
                      <StarRating value={rating} onChange={setRating} />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="review-comment"
                        className="text-xs font-semibold text-foreground"
                      >
                        Comment
                      </label>
                      <textarea
                        id="review-comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={3}
                        placeholder="Share your experience with this product..."
                        className="w-full rounded-[var(--radius-button)] border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
                      />
                    </div>

                    {formError && (
                      <p className="text-xs font-medium text-destructive">
                        {formError}
                      </p>
                    )}

                    <Button
                      type="button"
                      size="sm"
                      disabled={submitting}
                      onClick={() => handleSubmitReview(order._id)}
                    >
                      {submitting
                        ? "Submitting..."
                        : "Submit Review"}
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Submitted reviews */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">
          Submitted Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="Reviews you submit after delivery will appear here."
          />
        ) : (
          <ul className="space-y-3">
            {reviews.map((review) => (
              <li key={review._id} className="card-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium text-card-foreground">
                      {review.listingId?.title || "Listing"}
                    </p>
                    <StarRating value={review.rating} readOnly />
                    <p className="text-sm text-muted-foreground">
                      {review.comment}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
