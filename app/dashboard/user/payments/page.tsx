"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { DollarSign, Receipt, Wallet } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatCard } from "@/components/dashboard/stat-card"
import { apiFetch } from "@/lib/api-client"
import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

// GET /api/payments/my-payments — every payment where I am the buyer
// OR the seller (PAYMENT_FLOW.md §3.5: history for buyers + sellers).
// The endpoint returns the full list (no pagination), so the summary
// stats below are exact, not page-local estimates.
interface Payment {
  _id: string
  transactionId: string
  orderId: {
    _id: string
    status: string
    paymentStatus: string
    amount: number
    shippingAddress: string
  } | null
  buyerId: string
  sellerId: string
  amount: number
  currency: string
  method: string
  status: string
  paidAt: string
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

function shortId(id: string): string {
  return `#${id.slice(-8).toUpperCase()}`
}

export default function MyPaymentsPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const myId = (session?.user as { id?: string } | undefined)?.id

  const [payments, setPayments] = React.useState<Payment[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<Payment[]>("/api/payments/my-payments", {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setPayments(res.data)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load payments."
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

  // Client-side status filter (the endpoint has no query params).
  const visible =
    statusFilter === "all"
      ? payments
      : payments.filter((p) => p.status === statusFilter)

  // A payment counts as my "sale" when I am the seller on it.
  const totalSpent = payments
    .filter((p) => p.status === "paid" && p.sellerId !== myId)
    .reduce((sum, p) => sum + p.amount, 0)
  const totalReceived = payments
    .filter((p) => p.status === "paid" && p.sellerId === myId)
    .reduce((sum, p) => sum + p.amount, 0)

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="My Payments" />
        <TableSkeleton rows={5} />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="My Payments" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Payments"
        description="Every payment you've made or received on Bechedaw."
      />

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Spent"
          value={formatBdt(totalSpent)}
          icon={<Wallet className="size-5" />}
          accent="primary"
          subtitle="Sum of your paid purchases"
        />
        <StatCard
          title="Total Received"
          value={formatBdt(totalReceived)}
          icon={<DollarSign className="size-5" />}
          accent="success"
          subtitle="Sum of your paid sales"
        />
        <StatCard
          title="Transactions"
          value={payments.length}
          icon={<Receipt className="size-5" />}
          accent="muted"
          subtitle="All payment records"
        />
      </div>

      {/* Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Showing {visible.length} of {payments.length} payment
          {payments.length === 1 ? "" : "s"}
        </p>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter payments by status"
          className="h-10 rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
        >
          <option value="all">All statuses</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      {payments.length === 0 ? (
        <EmptyState
          title="No payments yet"
          description="Payments you make at checkout — and revenue from your sales — will appear here."
          actionLabel="Browse Listings"
          onAction={() => router.push("/listings")}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No matching payments"
          description="No records match the selected status."
          actionLabel="Clear filter"
          onAction={() => setStatusFilter("all")}
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Transaction
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Order
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Type
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Amount
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((tx) => {
                const isSale = tx.sellerId === myId

                return (
                  <tr
                    key={tx._id}
                    className="transition-colors hover:bg-accent/40"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-medium text-foreground">
                      {tx.transactionId}
                    </td>
                    <td className="px-4 py-3">
                      {tx.orderId ? (
                        <Link
                          href={`/dashboard/user/orders/${tx.orderId._id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {shortId(tx.orderId._id)}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-[var(--radius-button)] px-2 py-0.5 text-xs font-semibold",
                          isSale
                            ? "bg-success/10 text-success"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {isSale ? "Sale" : "Purchase"}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-foreground tabular-nums">
                      {formatBdt(tx.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={tx.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(tx.paidAt || tx.createdAt)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
