"use client"

import * as React from "react"
import {
  Ban,
  CheckCircle2,
  Eye,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react"
import { toast } from "react-toastify"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import { AccountDetailsDialog } from "@/components/dashboard/account-details-dialog"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/dashboard/data-table"
import { apiFetch, ApiError } from "@/lib/api-client"
import type { ApiPaginationMeta } from "@/lib/api-client"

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

interface SellerAccount {
  _id: string
  name: string
  email: string
  role: string
  sellerStatus?: string
  isBanned?: boolean
  businessName?: string
  createdAt: string
  image?: string
}

const APPLICATION_STATUS_FILTERS = [
  { value: "", label: "All applications" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
]

const SELLER_STATUS_FILTERS = [
  { value: "", label: "All sellers" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
]

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-BD", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

type TabKey = "sellers" | "applications"

export default function AdminSellersPage() {
  const [tab, setTab] = React.useState<TabKey>("sellers")

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Sellers"
        description="Review applications, monitor seller accounts and their marketplace activity."
      />

      <div className="flex gap-2" role="tablist" aria-label="Seller views">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "sellers"}
          onClick={() => setTab("sellers")}
          className={
            tab === "sellers"
              ? "inline-flex h-9 items-center rounded-[var(--radius-button)] bg-primary px-4 text-sm font-semibold text-primary-foreground"
              : "inline-flex h-9 items-center rounded-[var(--radius-button)] border border-border bg-background px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          }
        >
          Seller Accounts
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "applications"}
          onClick={() => setTab("applications")}
          className={
            tab === "applications"
              ? "inline-flex h-9 items-center rounded-[var(--radius-button)] bg-primary px-4 text-sm font-semibold text-primary-foreground"
              : "inline-flex h-9 items-center rounded-[var(--radius-button)] border border-border bg-background px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          }
        >
          Applications
        </button>
      </div>

      {tab === "sellers" ? (
        <SellerAccountsSection />
      ) : (
        <ApplicationsSection />
      )}
    </div>
  )
}

type PendingSellerAction = {
  seller: SellerAccount
  status: "approved" | "rejected"
} | null

function SellerAccountsSection() {
  const [sellers, setSellers] = React.useState<SellerAccount[]>([])
  const [meta, setMeta] = React.useState<ApiPaginationMeta | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )

  const [search, setSearch] = React.useState("")
  const [sellerStatus, setSellerStatus] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [reloadKey, setReloadKey] = React.useState(0)

  const [suspendTarget, setSuspendTarget] =
    React.useState<SellerAccount | null>(null)
  const [suspending, setSuspending] = React.useState(false)
  const [statusTarget, setStatusTarget] =
    React.useState<PendingSellerAction>(null)
  const [updatingStatus, setUpdatingStatus] = React.useState(false)
  const [detailsUser, setDetailsUser] =
    React.useState<SellerAccount | null>(null)

  React.useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams()
    params.set("role", "seller")
    if (sellerStatus) params.set("sellerStatus", sellerStatus)
    if (search.trim()) params.set("search", search.trim())
    params.set("page", String(page))
    params.set("limit", "20")

    apiFetch<SellerAccount[]>(`/api/users?${params.toString()}`, {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setSellers(res.data)
        setMeta(res.meta ?? null)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load sellers."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [search, sellerStatus, page, reloadKey])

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

  async function handleSuspend() {
    if (!suspendTarget) return
    setSuspending(true)

    const nextBanned = !suspendTarget.isBanned

    try {
      await apiFetch(`/api/users/${suspendTarget._id}/ban`, {
        method: "PATCH",
        body: { isBanned: nextBanned },
        requireAuth: true,
      })
      toast.success(
        nextBanned
          ? `${suspendTarget.name} suspended. They can no longer sign in.`
          : `${suspendTarget.name} reactivated.`
      )
      setSuspendTarget(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiError ? err.message : "Action failed."
      )
      setSuspendTarget(null)
    } finally {
      setSuspending(false)
    }
  }

  async function handleSellerStatusUpdate() {
    if (!statusTarget) return
    setUpdatingStatus(true)

    try {
      await apiFetch(`/api/users/${statusTarget.seller._id}/seller-status`, {
        method: "PATCH",
        body: { sellerStatus: statusTarget.status },
        requireAuth: true,
      })
      toast.success(
        statusTarget.status === "approved"
          ? `${statusTarget.seller.name} approved as a seller.`
          : `${statusTarget.seller.name} rejected.`
      )
      setStatusTarget(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiError ? err.message : "Status update failed."
      )
      setStatusTarget(null)
    } finally {
      setUpdatingStatus(false)
    }
  }

  if (isLoading) {
    return <TableSkeleton rows={6} />
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={handleRetry} />
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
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
            placeholder="Search by name, email or business..."
            aria-label="Search sellers"
            className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
          />
        </form>
        <select
          value={sellerStatus}
          onChange={(e) => {
            setSellerStatus(e.target.value)
            setPage(1)
          }}
          aria-label="Filter by seller status"
          className="h-10 cursor-pointer rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
        >
          {SELLER_STATUS_FILTERS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {sellers.length === 0 ? (
        <EmptyState
          title="No sellers found"
          description="Approved sellers and pending applicants will appear here."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Seller
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Business
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Joined
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sellers.map((seller) => (
                <tr
                  key={seller._id}
                  className="transition-colors hover:bg-accent/40"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {seller.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={seller.image}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : (
                          (seller.name || "S").charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {seller.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {seller.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {seller.businessName || "—"}
                  </td>
                  <td className="px-4 py-3">
                    {seller.isBanned ? (
                      <span className="inline-flex items-center rounded-[var(--radius-button)] border border-destructive/20 bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
                        Suspended
                      </span>
                    ) : (
                      <StatusBadge status={seller.sellerStatus || "pending"} />
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(seller.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      {!seller.isBanned &&
                        seller.sellerStatus !== "approved" && (
                          <button
                            type="button"
                            onClick={() =>
                              setStatusTarget({
                                seller,
                                status: "approved",
                              })
                            }
                            aria-label={`Approve ${seller.name}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-2.5 text-xs font-semibold text-success transition-colors hover:bg-success/20"
                          >
                            <CheckCircle2
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Approve
                          </button>
                        )}
                      {!seller.isBanned &&
                        (seller.sellerStatus || "pending") === "pending" && (
                          <button
                            type="button"
                            onClick={() =>
                              setStatusTarget({
                                seller,
                                status: "rejected",
                              })
                            }
                            aria-label={`Reject ${seller.name}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-2.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20"
                          >
                            <XCircle
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Reject
                          </button>
                        )}
                      <button
                        type="button"
                        onClick={() => setDetailsUser(seller)}
                        aria-label={`View details for ${seller.name}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-border bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => setSuspendTarget(seller)}
                        aria-label={
                          seller.isBanned
                            ? `Reactivate ${seller.name}`
                            : `Suspend ${seller.name}`
                        }
                        className={
                          seller.isBanned
                            ? "inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-2.5 text-xs font-semibold text-success transition-colors hover:bg-success/20"
                            : "inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-2.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20"
                        }
                      >
                        {seller.isBanned ? (
                          <ShieldCheck className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Ban className="size-3.5" aria-hidden="true" />
                        )}
                        {seller.isBanned ? "Reactivate" : "Suspend"}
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
        open={statusTarget !== null}
        title={
          statusTarget?.status === "approved"
            ? "Approve seller?"
            : "Reject seller?"
        }
        message={
          statusTarget?.status === "approved"
            ? `${statusTarget.seller.name} will gain full seller access and can create listings immediately.`
            : `${statusTarget?.seller.name ?? "This seller"} will be marked as rejected and cannot create listings.`
        }
        confirmLabel={
          statusTarget?.status === "approved" ? "Approve" : "Reject"
        }
        destructive={statusTarget?.status === "rejected"}
        loading={updatingStatus}
        onConfirm={handleSellerStatusUpdate}
        onCancel={() => setStatusTarget(null)}
      />

      <ConfirmDialog
        open={suspendTarget !== null}
        title={
          suspendTarget?.isBanned
            ? "Reactivate seller?"
            : "Suspend seller?"
        }
        message={
          suspendTarget?.isBanned
            ? `${suspendTarget.name} will be able to sign in and sell again.`
            : `${suspendTarget?.name ?? "This seller"} will no longer be able to sign in. Their listings and sales history stay intact.`
        }
        confirmLabel={suspendTarget?.isBanned ? "Reactivate" : "Suspend"}
        destructive={!suspendTarget?.isBanned}
        loading={suspending}
        onConfirm={handleSuspend}
        onCancel={() => setSuspendTarget(null)}
      />

      <AccountDetailsDialog
        open={detailsUser !== null}
        user={detailsUser}
        kind="seller"
        onClose={() => setDetailsUser(null)}
      />
    </div>
  )
}

type PendingReview = {
  application: Application
  status: "approved" | "rejected"
} | null

function ApplicationsSection() {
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
    try {
      await apiFetch(
        `/api/seller-applications/${pendingReview.application._id}/review`,
        {
          method: "PATCH",
          body: { status: pendingReview.status },
          requireAuth: true,
        }
      )
      toast.success(
        `${pendingReview.application.businessName} ${pendingReview.status}.`
      )
      setPendingReview(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiError ? err.message : "Review failed."
      )
      setPendingReview(null)
    } finally {
      setReviewing(false)
    }
  }

  if (isLoading) {
    return <TableSkeleton rows={5} />
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={handleRetry} />
  }

  const pendingCount = applications.filter(
    (a) => a.status === "pending"
  ).length

  return (
    <div className="space-y-6">
      {/* Status filter + pending count */}
      <div className="flex flex-wrap items-center gap-2">
        {APPLICATION_STATUS_FILTERS.map((opt) => (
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
        <span className="ml-auto inline-flex items-center rounded-[var(--radius-button)] bg-warning/10 px-3 py-1.5 text-sm font-semibold text-warning">
          {pendingCount} pending
        </span>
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
