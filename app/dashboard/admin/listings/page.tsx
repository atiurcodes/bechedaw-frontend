"use client"

import * as React from "react"
import { CheckCircle2, Search, Star, Trash2, XCircle } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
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

interface AdminListing {
  _id: string
  title: string
  price: number
  status: string
  views: number
  isFeatured: boolean
  images: string[]
  createdAt: string
  sellerId: string
}

type PendingAction =
  | { type: "status"; listing: AdminListing; status: string }
  | { type: "feature"; listing: AdminListing; isFeatured: boolean }
  | { type: "delete"; listing: AdminListing }
  | null

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "active", label: "Active" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
]

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-BD", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export default function AdminListingsPage() {
  const [listings, setListings] = React.useState<AdminListing[]>([])
  const [meta, setMeta] = React.useState<ApiPaginationMeta | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )

  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [reloadKey, setReloadKey] = React.useState(0)

  const [pendingAction, setPendingAction] = React.useState<PendingAction>(
    null
  )
  const [acting, setActing] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams()
    if (search.trim()) params.set("search", search.trim())
    if (status) params.set("status", status)
    params.set("page", String(page))
    params.set("limit", "20")

    apiFetch<AdminListing[]>(
      `/api/listings/admin/all?${params.toString()}`,
      { requireAuth: true }
    )
      .then((res) => {
        if (cancelled) return
        setListings(res.data)
        setMeta(res.meta ?? null)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load listings."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [search, status, page, reloadKey])

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPage(1)
    setReloadKey((k) => k + 1)
  }

  function handleRetry() {
    setIsLoading(true)
    setErrorMessage(null)
    setReloadKey((k) => k + 1)
  }

  async function handleConfirmAction() {
    if (!pendingAction) return
    setActing(true)
    setNotice(null)

    try {
      if (pendingAction.type === "status") {
        await apiFetch(`/api/listings/${pendingAction.listing._id}/status`, {
          method: "PATCH",
          body: { status: pendingAction.status },
          requireAuth: true,
        })
        setNotice(
          `"${pendingAction.listing.title}" ${pendingAction.status}.`
        )
      } else if (pendingAction.type === "feature") {
        await apiFetch(`/api/listings/${pendingAction.listing._id}/feature`, {
          method: "PATCH",
          body: { isFeatured: pendingAction.isFeatured },
          requireAuth: true,
        })
        setNotice(
          `"${pendingAction.listing.title}" ${pendingAction.isFeatured ? "featured" : "unfeatured"}.`
        )
      } else {
        await apiFetch(`/api/listings/${pendingAction.listing._id}/admin`, {
          method: "DELETE",
          requireAuth: true,
        })
        setNotice(`"${pendingAction.listing.title}" removed.`)
      }
      setPendingAction(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setNotice(
        err instanceof ApiError ? err.message : "Action failed."
      )
      setPendingAction(null)
    } finally {
      setActing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Listings" />
        <TableSkeleton rows={6} />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Listings" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Listings"
        description="Approve pending items, feature highlights or remove violations."
      />

      {notice && (
        <p
          role="status"
          className="rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success"
        >
          {notice}
        </p>
      )}

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search listings by title..."
              aria-label="Search listings"
              className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
            />
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setStatus(opt.value)
                setPage(1)
              }}
              aria-pressed={status === opt.value}
              className={
                status === opt.value
                  ? "inline-flex h-8 items-center rounded-[var(--radius-button)] bg-primary px-3.5 text-xs font-semibold text-primary-foreground"
                  : "inline-flex h-8 items-center rounded-[var(--radius-button)] border border-border bg-background px-3.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              }
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {listings.length === 0 ? (
        <EmptyState
          title="No listings found"
          description="Try adjusting your search or status filter."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Product
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Price
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Views
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Listed
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {listings.map((listing) => (
                <tr
                  key={listing._id}
                  className="transition-colors hover:bg-accent/40"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-button)] bg-muted">
                        {listing.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={listing.images[0]}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {listing.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          Seller: {listing.sellerId}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-foreground tabular-nums">
                    {formatBdt(listing.price)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col items-start gap-1">
                      <StatusBadge status={listing.status} />
                      {listing.isFeatured && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-warning">
                          <Star
                            className="size-3 fill-current"
                            aria-hidden="true"
                          />
                          Featured
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground tabular-nums">
                    {listing.views}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(listing.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      {listing.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                type: "status",
                                listing,
                                status: "approved",
                              })
                            }
                            aria-label={`Approve ${listing.title}`}
                            className="flex size-8 items-center justify-center rounded-[var(--radius-button)] text-success transition-colors hover:bg-success/10"
                          >
                            <CheckCircle2
                              className="size-4"
                              aria-hidden="true"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                type: "status",
                                listing,
                                status: "rejected",
                              })
                            }
                            aria-label={`Reject ${listing.title}`}
                            className="flex size-8 items-center justify-center rounded-[var(--radius-button)] text-destructive transition-colors hover:bg-destructive/10"
                          >
                            <XCircle
                              className="size-4"
                              aria-hidden="true"
                            />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            type: "feature",
                            listing,
                            isFeatured: !listing.isFeatured,
                          })
                        }
                        aria-label={
                          listing.isFeatured
                            ? `Unfeature ${listing.title}`
                            : `Feature ${listing.title}`
                        }
                        className={
                          listing.isFeatured
                            ? "flex size-8 items-center justify-center rounded-[var(--radius-button)] text-warning transition-colors hover:bg-warning/10"
                            : "flex size-8 items-center justify-center rounded-[var(--radius-button)] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                        }
                      >
                        <Star
                          className={
                            listing.isFeatured
                              ? "size-4 fill-current"
                              : "size-4"
                          }
                          aria-hidden="true"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({ type: "delete", listing })
                        }
                        aria-label={`Remove ${listing.title}`}
                        className="flex size-8 items-center justify-center rounded-[var(--radius-button)] text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {meta && (
            <div className="px-4 pt-2 pb-4">
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={pendingAction !== null}
        title={
          pendingAction?.type === "status"
            ? pendingAction.status === "approved"
              ? "Approve listing?"
              : "Reject listing?"
            : pendingAction?.type === "feature"
              ? pendingAction.isFeatured
                ? "Feature listing?"
                : "Remove feature?"
              : "Remove listing?"
        }
        message={
          pendingAction
            ? pendingAction.type === "delete"
              ? `"${pendingAction.listing.title}" will be permanently removed from the marketplace.`
              : pendingAction.type === "feature"
                ? `"${pendingAction.listing.title}" will ${pendingAction.isFeatured ? "appear in the featured section" : "no longer be featured"}.`
                : `"${pendingAction.listing.title}" will become visible to all buyers.`
            : ""
        }
        confirmLabel={
          pendingAction?.type === "status"
            ? pendingAction.status === "approved"
              ? "Approve"
              : "Reject"
            : pendingAction?.type === "feature"
              ? pendingAction.isFeatured
                ? "Feature"
                : "Unfeature"
              : "Remove"
        }
        destructive={
          (pendingAction?.type === "status" &&
            pendingAction.status === "rejected") ||
          pendingAction?.type === "delete"
        }
        loading={acting}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  )
}
