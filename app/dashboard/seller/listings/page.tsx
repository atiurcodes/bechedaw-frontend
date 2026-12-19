"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Pencil, Plus, Trash2 } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { buttonVariants } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface SellerListing {
  _id: string
  title: string
  price: number
  status: string
  views: number
  isFeatured: boolean
  images: string[]
  createdAt: string
}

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

export default function SellerListingsPage() {
  const router = useRouter()
  const [listings, setListings] = React.useState<SellerListing[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [reloadKey, setReloadKey] = React.useState(0)

  const [deleteTarget, setDeleteTarget] =
    React.useState<SellerListing | null>(null)
  const [deleting, setDeleting] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<SellerListing[]>("/api/listings/mine", {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setListings(res.data)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load your listings."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  function handleRetry() {
    setIsLoading(true)
    setErrorMessage(null)
    setReloadKey((k) => k + 1)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setNotice(null)
    try {
      await apiFetch(`/api/listings/${deleteTarget._id}`, {
        method: "DELETE",
        requireAuth: true,
      })
      setNotice(`"${deleteTarget.title}" deleted.`)
      setDeleteTarget(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : "Could not delete listing."
      )
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="My Listings" />
        <TableSkeleton rows={5} />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="My Listings" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Listings"
        description="All items you've listed for sale."
        action={
          <Link
            href="/dashboard/seller/listings/create"
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "gap-1.5"
            )}
          >
            <Plus className="size-4" aria-hidden="true" />
            New Listing
          </Link>
        }
      />

      {notice && (
        <p
          role="status"
          className="rounded-[var(--radius-button)] border border-border bg-accent px-4 py-3 text-sm font-medium text-accent-foreground"
        >
          {notice}
        </p>
      )}

      {listings.length === 0 ? (
        <EmptyState
          title="No listings yet"
          description="Create your first listing to start selling on Bechedaw."
          actionLabel="Create Listing"
          onAction={() => router.push("/dashboard/seller/listings/create")}
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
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
                      <span className="font-medium text-foreground">
                        {listing.title}
                      </span>
                      {listing.isFeatured && (
                        <span className="rounded-[var(--radius-button)] bg-warning/10 px-1.5 py-0.5 text-[10px] font-semibold text-warning">
                          Featured
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-foreground tabular-nums">
                    {formatBdt(listing.price)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={listing.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground tabular-nums">
                    {listing.views}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(listing.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/dashboard/seller/listings/${listing._id}/edit`
                          )
                        }
                        disabled={listing.status === "sold"}
                        aria-label={`Edit ${listing.title}`}
                        className="flex size-8 items-center justify-center rounded-[var(--radius-button)] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(listing)}
                        aria-label={`Delete ${listing.title}`}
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
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete listing?"
        message={`"${deleteTarget?.title ?? ""}" will be permanently removed. Historical orders are preserved.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
