"use client"

import * as React from "react"
import { Star, Trash2 } from "lucide-react"

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/dashboard/data-table"
import { apiFetch, ApiError } from "@/lib/api-client"
import type { ApiPaginationMeta } from "@/lib/api-client"

interface AdminReview {
  _id: string
  rating: number
  comment: string
  createdAt: string
  orderId?: string
  listingId: { title: string; images: string[] } | null
  reviewerId: { name: string; email: string } | null
  sellerId: { name: string; email: string } | null
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-BD", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = React.useState<AdminReview[]>([])
  const [meta, setMeta] = React.useState<ApiPaginationMeta | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [page, setPage] = React.useState(1)
  const [reloadKey, setReloadKey] = React.useState(0)

  const [pendingDelete, setPendingDelete] =
    React.useState<AdminReview | null>(null)
  const [deleting, setDeleting] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<AdminReview[]>(
      `/api/reviews/admin/all?page=${page}&limit=20`,
      { requireAuth: true }
    )
      .then((res) => {
        if (cancelled) return
        setReviews(res.data)
        setMeta(res.meta ?? null)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load reviews."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [page, reloadKey])

  function handleRetry() {
    setIsLoading(true)
    setErrorMessage(null)
    setReloadKey((k) => k + 1)
  }

  async function handleDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    setNotice(null)
    try {
      await apiFetch(`/api/reviews/admin/${pendingDelete._id}`, {
        method: "DELETE",
        requireAuth: true,
      })
      setNotice("Review removed.")
      setPendingDelete(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setNotice(
        err instanceof ApiError ? err.message : "Could not remove review."
      )
      setPendingDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Reviews" />
        <TableSkeleton rows={6} />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Reviews" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Reviews"
        description="Moderate feedback across the marketplace."
      />

      {notice && (
        <p
          role="status"
          className="rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success"
        >
          {notice}
        </p>
      )}

      {reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          description="Reviews submitted by buyers will appear here."
        />
      ) : (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li key={review._id} className="card-surface p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-card-foreground">
                      {review.listingId?.title || "Listing removed"}
                    </p>
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={
                            i < review.rating
                              ? "size-3.5 fill-current text-warning"
                              : "size-3.5 text-border"
                          }
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {review.rating}/5
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    {review.comment}
                  </p>

                  <p className="text-xs text-muted-foreground/80">
                    By {review.reviewerId?.name || "Unknown"} (
                    {review.reviewerId?.email || "—"}) · Seller:{" "}
                    {review.sellerId?.name || "—"} ·{" "}
                    {formatDate(review.createdAt)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setPendingDelete(review)}
                  aria-label="Remove review"
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-2.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {meta && (
        <div className="card-surface px-4 py-3">
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Remove review?"
        message="This review will be permanently removed from the marketplace."
        confirmLabel="Remove"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
