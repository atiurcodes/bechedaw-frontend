"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, RotateCcw, Search } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/dashboard/data-table"
import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"
import { orderStatusUrl } from "@/lib/order-actions"
import type { ApiPaginationMeta } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface AdminOrder {
  _id: string
  amount: number
  status: string
  paymentStatus: string
  shippingAddress: string
  createdAt: string
  listingId: { title: string; images: string[] } | null
  buyerId: string | { name: string; email: string } | null
  sellerId: string | { name: string; email: string } | null
}

const STATUS_FILTERS = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
]

const PAYMENT_FILTERS = [
  { value: "", label: "All payments" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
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

function personName(
  value: string | { name: string; email: string } | null
): string {
  if (!value) return "—"
  if (typeof value === "string") return value
  return value.name
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = React.useState<AdminOrder[]>([])
  const [meta, setMeta] = React.useState<ApiPaginationMeta | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )

  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [paymentStatus, setPaymentStatus] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [reloadKey, setReloadKey] = React.useState(0)

  const [refundTarget, setRefundTarget] = React.useState<AdminOrder | null>(
    null
  )
  const [isRefunding, setIsRefunding] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams()
    if (search.trim()) params.set("search", search.trim())
    if (status) params.set("status", status)
    if (paymentStatus) params.set("paymentStatus", paymentStatus)
    params.set("page", String(page))
    params.set("limit", "20")

    apiFetch<AdminOrder[]>(`/api/orders?${params.toString()}`, {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setOrders(res.data)
        setMeta(res.meta ?? null)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load orders."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [search, status, paymentStatus, page, reloadKey])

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

  async function handleRefund() {
    if (!refundTarget) return
    setIsRefunding(true)
    setNotice(null)
    try {
      await apiFetch(orderStatusUrl(refundTarget._id, "refunded"), {
        method: "PATCH",
        body: { status: "refunded" },
        requireAuth: true,
      })
      setNotice(
        `Order #${refundTarget._id.slice(-8).toUpperCase()} refunded.`
      )
      setRefundTarget(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : "Could not refund the order."
      )
      setRefundTarget(null)
    } finally {
      setIsRefunding(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Orders" />
        <TableSkeleton rows={6} />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Orders" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Orders"
        description="Search orders by ID, buyer, seller or listing title."
      />

      {notice && (
        <p
          role="status"
          className="rounded-[var(--radius-button)] border border-border bg-accent px-4 py-3 text-sm font-medium text-accent-foreground"
        >
          {notice}
        </p>
      )}

      {/* Filters */}
      <div className="space-y-3">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, name or email..."
            aria-label="Search orders"
            className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
          />
        </form>

        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by order status"
            className="h-9 cursor-pointer rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
          >
            {STATUS_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by payment status"
            className="h-9 cursor-pointer rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
          >
            {PAYMENT_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders found"
          description="Try adjusting your search or filters."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Order
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Buyer
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Seller
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Amount
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Payment
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Date
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr
                  key={order._id}
                  className="transition-colors hover:bg-accent/40"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">
                      #{order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="max-w-[160px] truncate text-xs text-muted-foreground">
                      {order.listingId?.title || "Listing removed"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    {personName(order.buyerId)}
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    {personName(order.sellerId)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-foreground tabular-nums">
                    {formatBdt(order.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.paymentStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {order.paymentStatus === "paid" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="gap-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setRefundTarget(order)}
                        >
                          <RotateCcw
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          Refund
                        </Button>
                      )}
                      <Link
                        href={`/dashboard/user/orders/${order._id}`}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                          "gap-1"
                        )}
                      >
                        Details
                        <ArrowRight
                          className="size-3.5"
                          aria-hidden="true"
                        />
                      </Link>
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
        open={refundTarget !== null}
        title="Refund this order?"
        message={`${formatBdt(refundTarget?.amount ?? 0)} will be marked as refunded. The payment record and order status update together.`}
        confirmLabel="Refund"
        destructive
        loading={isRefunding}
        onConfirm={handleRefund}
        onCancel={() => setRefundTarget(null)}
      />
    </div>
  )
}
