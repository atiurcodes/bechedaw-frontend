"use client"

import * as React from "react"
import { CheckCircle2, Eye, XCircle } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { apiFetch, ApiError } from "@/lib/api-client"

interface Application {
  _id: string
  userId: string
  businessName: string
  businessDescription: string
  nidOrDocument: string
  status: string
  reviewedAt?: string | null
  createdAt: string
}

const STATUS_FILTERS = [
  { value: "", label: "All applications" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
]

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-BD", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

type PendingReview = {
  application: Application
  status: "approved" | "rejected"
} | null

export default function AdminSellersPage() {
  const [applications, setApplications] = React.useState<Application[]>(
    []
  )
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [statusFilter, setStatusFilter] = React.useState("")
  const [reloadKey, setReloadKey] = React.useState(0)

  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [pendingReview, setPendingReview] = React.useState<PendingReview>(
    null
  )
  const [reviewing, setReviewing] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    const qs = statusFilter ? `?status=${statusFilter}` : ""

    apiFetch<Application[]>(`/api/seller-applications${qs}`, {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setApplications(res.data)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load applications."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [statusFilter, reloadKey])

  function handleRetry() {
    setIsLoading(true)
    setErrorMessage(null)
    setReloadKey((k) => k + 1)
  }

  async function handleReview() {
    if (!pendingReview) return
    setReviewing(true)
    setNotice(null)
    try {
      await apiFetch(
        `/api/seller-applications/${pendingReview.application._id}/review`,
        {
          method: "PATCH",
          body: { status: pendingReview.status },
          requireAuth: true,
        }
      )
      setNotice(
        `${pendingReview.application.businessName} ${pendingReview.status}.`
      )
      setPendingReview(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setNotice(
        err instanceof ApiError ? err.message : "Review failed."
      )
      setPendingReview(null)
    } finally {
      setReviewing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Sellers" />
        <TableSkeleton rows={5} />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Sellers" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  const pendingCount = applications.filter(
    (a) => a.status === "pending"
  ).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Sellers"
        description="Review seller applications and grant marketplace access."
        action={
          <span className="inline-flex items-center rounded-[var(--radius-button)] bg-warning/10 px-3 py-1.5 text-sm font-semibold text-warning">
            {pendingCount} pending
          </span>
        }
      />

      {notice && (
        <p
          role="status"
          className="rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success"
        >
          {notice}
        </p>
      )}

      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setStatusFilter(opt.value)}
            aria-pressed={statusFilter === opt.value}
            className={
              statusFilter === opt.value
                ? "inline-flex h-9 items-center rounded-[var(--radius-button)] bg-primary px-4 text-sm font-semibold text-primary-foreground"
                : "inline-flex h-9 items-center rounded-[var(--radius-button)] border border-border bg-background px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            }
          >
            {opt.label}
          </button>
        ))}
      </div>

      {applications.length === 0 ? (
        <EmptyState
          title="No applications found"
          description="Seller applications submitted by users will appear here."
        />
      ) : (
        <ul className="space-y-4">
          {applications.map((app) => {
            const isExpanded = expandedId === app._id
            return (
              <li key={app._id} className="card-surface p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-card-foreground">
                        {app.businessName}
                      </h2>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Applicant ID: {app.userId} · Submitted{" "}
                      {formatDate(app.createdAt)}
                    </p>
                    {!isExpanded && (
                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        {app.businessDescription}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : app._id)
                      }
                      className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-border bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      {isExpanded ? "Hide" : "Details"}
                    </button>

                    {app.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingReview({
                              application: app,
                              status: "approved",
                            })
                          }
                          className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-2.5 text-xs font-semibold text-success transition-colors hover:bg-success/20"
                        >
                          <CheckCircle2
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingReview({
                              application: app,
                              status: "rejected",
                            })
                          }
                          className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-2.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20"
                        >
                          <XCircle
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 space-y-4 border-t border-border pt-4">
                    <div>
                      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Business Description
                      </h3>
                      <p className="mt-1.5 text-sm whitespace-pre-line text-foreground">
                        {app.businessDescription}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        NID / Document
                      </h3>
                      <p className="mt-1.5 text-sm break-all text-foreground">
                        {app.nidOrDocument}
                      </p>
                    </div>
                    {app.reviewedAt && (
                      <div>
                        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                          Reviewed
                        </h3>
                        <p className="mt-1.5 text-sm text-foreground">
                          {formatDate(app.reviewedAt)}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <ConfirmDialog
        open={pendingReview !== null}
        title={
          pendingReview?.status === "approved"
            ? "Approve seller?"
            : "Reject application?"
        }
        message={
          pendingReview?.status === "approved"
            ? `"${pendingReview.application.businessName}" will gain seller access and can create listings immediately.`
            : `"${pendingReview?.application.businessName}" will be rejected. The applicant can reapply later.`
        }
        confirmLabel={
          pendingReview?.status === "approved" ? "Approve" : "Reject"
        }
        destructive={pendingReview?.status === "rejected"}
        loading={reviewing}
        onConfirm={handleReview}
        onCancel={() => setPendingReview(null)}
      />
    </div>
  )
}
