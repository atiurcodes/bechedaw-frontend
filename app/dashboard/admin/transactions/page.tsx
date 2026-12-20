"use client"

import * as React from "react"
import { DollarSign, Search } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/dashboard/data-table"
import { StatCard } from "@/components/dashboard/stat-card"
import { apiFetch } from "@/lib/api-client"
import type { ApiPaginationMeta } from "@/lib/api-client"

interface Transaction {
  _id: string
  transactionId: string
  orderId: {
    _id: string
    status: string
    paymentStatus: string
  } | null
  buyerId: string | { name: string; email: string }
  sellerId: string | { name: string; email: string }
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

function personName(value: string | { name: string; email: string }): string {
  if (typeof value === "string") return "—"
  return value.name || value.email
}

function shortId(id: string): string {
  return `#${id.slice(-8).toUpperCase()}`
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = React.useState<Transaction[]>(
    []
  )
  const [meta, setMeta] = React.useState<ApiPaginationMeta | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )

  const [search, setSearch] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [reloadKey, setReloadKey] = React.useState(0)

  // Platform revenue across all paid orders (not paginated)
  const [totalRevenue, setTotalRevenue] = React.useState(0)
  const [paidCount, setPaidCount] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams()
    if (search.trim()) params.set("search", search.trim())
    params.set("page", String(page))
    params.set("limit", "20")

    apiFetch<Transaction[]>(`/api/payments?${params.toString()}`, {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setTransactions(res.data)
        setMeta(res.meta ?? null)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load transactions."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [search, page, reloadKey])

  // Total revenue stat (sum client-side would be inaccurate for large
  // datasets, so reuse the analytics endpoint)
  React.useEffect(() => {
    let cancelled = false

    apiFetch<{ totalRevenue: number; paidOrders: number }>(
      "/api/analytics/admin",
      { requireAuth: true }
    )
      .then((res) => {
        if (cancelled) return
        setTotalRevenue(res.data.totalRevenue)
        setPaidCount(res.data.paidOrders)
      })
      .catch(() => {
        // Non-critical: stats row simply stays at zero
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Transactions" />
        <TableSkeleton rows={6} />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="Transactions" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="All payment transactions across the marketplace."
      />

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Platform Revenue"
          value={formatBdt(totalRevenue)}
          icon={<DollarSign className="size-5" />}
          accent="success"
          subtitle="Sum of all paid orders"
        />
        <StatCard
          title="Paid Orders"
          value={paidCount}
          icon={<DollarSign className="size-5" />}
          accent="primary"
          subtitle="Completed payments"
        />
        <StatCard
          title="Shown on This Page"
          value={transactions.length}
          icon={<DollarSign className="size-5" />}
          accent="muted"
          subtitle="Transactions in current view"
        />
      </div>

      {/* Search */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by transaction or order ID..."
          aria-label="Search transactions"
          className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
        />
      </form>

      {transactions.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description="Payments will appear here once buyers complete checkout."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Transaction
                </th>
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
                  Method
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
              {transactions.map((tx) => (
                <tr
                  key={tx._id}
                  className="transition-colors hover:bg-accent/40"
                >
                  <td className="px-4 py-3 font-mono text-xs font-medium text-foreground">
                    {tx.transactionId}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {tx.orderId ? shortId(tx.orderId._id) : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {personName(tx.buyerId)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {personName(tx.sellerId)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-foreground tabular-nums">
                    {formatBdt(tx.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-[var(--radius-button)] bg-muted px-2 py-0.5 text-xs font-semibold capitalize text-muted-foreground">
                      {tx.method}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={tx.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(tx.paidAt || tx.createdAt)}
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
    </div>
  )
}
