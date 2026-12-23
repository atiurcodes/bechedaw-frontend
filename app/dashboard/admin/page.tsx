"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  DollarSign,
  FolderOpen,
  ListOrdered,
  ShoppingBag,
  UserCheck,
  Users,
} from "lucide-react"

import {
  EmptyState,
  ErrorState,
  StatCardSkeleton,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatCard } from "@/components/dashboard/stat-card"
import { buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface MonthlyPoint {
  year: number
  month: number
  count: number
}

interface TopCategory {
  name: string | null
  count: number
}

interface SellerApplicationTrend {
  year: number
  month: number
  total: number
  approved: number
  rejected: number
  pending: number
}

interface AdminStats {
  totalUsers: number
  totalSellers: number
  pendingSellers: number
  approvedSellers: number
  totalListings: number
  activeListings: number
  pendingListings: number
  soldListings: number
  totalOrders: number
  paidOrders: number
  totalRevenue: number
  pendingApplications: number
  monthlyOrders: MonthlyPoint[]
  monthlyListings: MonthlyPoint[]
  topCategories: TopCategory[]
  sellerApplicationTrends?: SellerApplicationTrend[]
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

function MonthlyBarChart({
  points,
  unit,
  emptyTitle,
  emptyDescription,
}: {
  points: MonthlyPoint[]
  unit: string
  emptyTitle: string
  emptyDescription: string
}) {
  if (points.length === 0) {
    return (
      <div className="px-5 py-8">
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
        />
      </div>
    )
  }

  // Oldest first for a left-to-right timeline
  const ordered = [...points].reverse()
  const max = Math.max(...ordered.map((p) => p.count), 1)

  return (
    <div className="px-5 py-5">
      <div className="flex h-40 items-end gap-2">
        {ordered.map((point) => {
          const height = Math.max(
            4,
            Math.round((point.count / max) * 100)
          )
          return (
            <div
              key={`${point.year}-${point.month}`}
              className="group relative flex-1"
              title={`${MONTH_NAMES[point.month - 1]} ${point.year}: ${point.count} ${unit}`}
            >
              <div
                className="w-full rounded-t-[var(--radius-button)] bg-primary/80 transition-colors group-hover:bg-primary"
                style={{ height: `${height}%` }}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
        <span>
          {MONTH_NAMES[ordered[0].month - 1]} {ordered[0].year}
        </span>
        <span>
          {MONTH_NAMES[ordered[ordered.length - 1].month - 1]}{" "}
          {ordered[ordered.length - 1].year}
        </span>
      </div>
    </div>
  )
}

export default function AdminOverviewPage() {
  const [stats, setStats] = React.useState<AdminStats | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<AdminStats>("/api/analytics/admin", {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setStats(res.data)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load admin stats."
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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Admin Overview" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <TableSkeleton rows={4} />
          </div>
          <TableSkeleton rows={3} />
        </div>
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="Admin Overview" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Overview"
        description="Platform health across users, listings and orders."
      />

      {/* Stats row 1 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats?.totalUsers ?? 0}
          icon={<Users className="size-5" />}
          accent="primary"
          subtitle={`${stats?.approvedSellers ?? 0} approved sellers`}
        />
        <StatCard
          title="Total Listings"
          value={stats?.totalListings ?? 0}
          icon={<FolderOpen className="size-5" />}
          accent="warning"
          subtitle={`${stats?.activeListings ?? 0} active · ${stats?.pendingListings ?? 0} pending`}
        />
        <StatCard
          title="Total Orders"
          value={stats?.totalOrders ?? 0}
          icon={<ListOrdered className="size-5" />}
          accent="muted"
          subtitle={`${stats?.paidOrders ?? 0} paid`}
        />
        <StatCard
          title="Total Revenue"
          value={formatBdt(stats?.totalRevenue ?? 0)}
          icon={<DollarSign className="size-5" />}
          accent="success"
          subtitle="All paid orders"
        />
      </div>

      {/* Stats row 2 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Pending Applications"
          value={stats?.pendingApplications ?? 0}
          icon={<UserCheck className="size-5" />}
          accent="warning"
          subtitle="Seller applications to review"
        />
        <StatCard
          title="Pending Sellers"
          value={stats?.pendingSellers ?? 0}
          icon={<ShoppingBag className="size-5" />}
          accent="muted"
          subtitle="Awaiting approval"
        />
        <StatCard
          title="Sold Listings"
          value={stats?.soldListings ?? 0}
          icon={<FolderOpen className="size-5" />}
          accent="primary"
          subtitle="Completed sales"
        />
      </div>

      {/* Trend + categories */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="order-trend-heading"
          className="card-surface lg:col-span-2"
        >
          <div className="border-b border-border px-5 py-4">
            <h2
              id="order-trend-heading"
              className="text-sm font-semibold text-card-foreground"
            >
              Monthly Orders
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Last 12 months of order volume
            </p>
          </div>
          <MonthlyBarChart
            points={stats?.monthlyOrders ?? []}
            unit="orders"
            emptyTitle="No order data yet"
            emptyDescription="Monthly order trends will appear once orders come in."
          />
        </section>

        <section
          aria-labelledby="top-categories-heading"
          className="card-surface"
        >
          <div className="border-b border-border px-5 py-4">
            <h2
              id="top-categories-heading"
              className="text-sm font-semibold text-card-foreground"
            >
              Popular Categories
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              By listing count
            </p>
          </div>

          {!stats?.topCategories.length ? (
            <div className="px-5 py-8">
              <EmptyState
                title="No categories yet"
                description="Category breakdowns appear once listings exist."
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {stats.topCategories.map((cat, index) => (
                <li
                  key={`${cat.name ?? "uncategorized"}-${index}`}
                  className="flex items-center justify-between px-5 py-3"
                >
                  <span className="truncate text-sm text-foreground">
                    {cat.name || "Uncategorized"}
                  </span>
                  <span className="ml-3 shrink-0 rounded-[var(--radius-button)] bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary tabular-nums">
                    {cat.count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Listing & Seller Approval trends */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="listing-trend-heading"
          className="card-surface"
        >
          <div className="border-b border-border px-5 py-4">
            <h2
              id="listing-trend-heading"
              className="text-sm font-semibold text-card-foreground"
            >
              Monthly Listings
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Last 12 months of listings created
            </p>
          </div>
          <MonthlyBarChart
            points={stats?.monthlyListings ?? []}
            unit="listings"
            emptyTitle="No listing data yet"
            emptyDescription="Monthly listing trends will appear once sellers add items."
          />
        </section>

        <section
          aria-labelledby="seller-approval-trends-heading"
          className="card-surface"
        >
          <div className="border-b border-border px-5 py-4">
            <h2
              id="seller-approval-trends-heading"
              className="text-sm font-semibold text-card-foreground"
            >
              Seller Application Trends
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Monthly seller applications by approval status
            </p>
          </div>
          {(stats?.sellerApplicationTrends ?? []).length === 0 ? (
            <div className="px-5 py-8">
              <EmptyState
                title="No seller application data yet"
                description="Approval trends will appear once users apply to become sellers."
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {(stats?.sellerApplicationTrends ?? []).map((trend) => (
                <li
                  key={`${trend.year}-${trend.month}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs"
                >
                  <span className="font-semibold text-card-foreground">
                    {MONTH_NAMES[trend.month - 1]} {trend.year}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-success/10 px-2 py-0.5 font-medium text-success">
                      {trend.approved} approved
                    </span>
                    <span className="rounded bg-warning/10 px-2 py-0.5 font-medium text-warning">
                      {trend.pending} pending
                    </span>
                    <span className="rounded bg-destructive/10 px-2 py-0.5 font-medium text-destructive">
                      {trend.rejected} rejected
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/dashboard/admin/sellers"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "card-surface group h-auto justify-between gap-4 p-5 text-left transition-shadow hover:shadow-[var(--shadow-elevated)]"
          )}
        >
          <div>
            <p className="text-sm font-semibold text-card-foreground">
              Review Sellers
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Approve or reject applications
            </p>
          </div>
          <ArrowRight
            className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
        <Link
          href="/dashboard/admin/listings"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "card-surface group h-auto justify-between gap-4 p-5 text-left transition-shadow hover:shadow-[var(--shadow-elevated)]"
          )}
        >
          <div>
            <p className="text-sm font-semibold text-card-foreground">
              Moderate Listings
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Approve pending items
            </p>
          </div>
          <ArrowRight
            className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
        <Link
          href="/dashboard/admin/users"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "card-surface group h-auto justify-between gap-4 p-5 text-left transition-shadow hover:shadow-[var(--shadow-elevated)]"
          )}
        >
          <div>
            <p className="text-sm font-semibold text-card-foreground">
              Manage Users
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Ban, unban or promote
            </p>
          </div>
          <ArrowRight
            className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
        <Link
          href="/dashboard/admin/orders"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "card-surface group h-auto justify-between gap-4 p-5 text-left transition-shadow hover:shadow-[var(--shadow-elevated)]"
          )}
        >
          <div>
            <p className="text-sm font-semibold text-card-foreground">
              Manage Orders
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Search and update orders
            </p>
          </div>
          <ArrowRight
            className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>
    </div>
  )
}
