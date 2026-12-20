"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  DollarSign,
  FolderOpen,
  ListOrdered,
  PackageCheck,
  Truck,
} from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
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

interface RecentOrder {
  _id: string
  amount: number
  status: string
  paymentStatus: string
  createdAt: string
  listingId: { title: string; images: string[] } | null
  buyerId: { name: string } | null
}

interface SalesTrendPoint {
  year: number
  month: number
  total: number
  count: number
}

interface SellerStats {
  totalListings: number
  activeListings: number
  pendingListings: number
  soldListings: number
  totalOrders: number
  paidOrders: number
  totalRevenue: number
  pendingShipments: number
  recentOrders: RecentOrder[]
  salesTrend: SalesTrendPoint[]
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

function RevenueTrend({ points }: { points: SalesTrendPoint[] }) {
  if (points.length === 0) {
    return (
      <div className="px-5 py-8">
        <EmptyState
          title="No sales data yet"
          description="Revenue trends will appear once you start making sales."
        />
      </div>
    )
  }

  const max = Math.max(...points.map((p) => p.total), 1)

  return (
    <div className="px-5 py-5">
      <div className="flex h-40 items-end gap-2">
        {points.map((point) => {
          const height = Math.max(
            4,
            Math.round((point.total / max) * 100)
          )
          return (
            <div
              key={`${point.year}-${point.month}`}
              className="group relative flex-1"
              title={`${MONTH_NAMES[point.month - 1]} ${point.year}: ${formatBdt(point.total)}`}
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
          {MONTH_NAMES[points[0].month - 1]} {points[0].year}
        </span>
        <span>
          {
            MONTH_NAMES[
              points[points.length - 1].month - 1
            ]
          }{" "}
          {points[points.length - 1].year}
        </span>
      </div>
    </div>
  )
}

export default function SellerOverviewPage() {
  const [stats, setStats] = React.useState<SellerStats | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<SellerStats>("/api/analytics/seller", {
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
            : "Failed to load seller stats."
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
        <PageHeader title="Seller Overview" />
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
        <PageHeader title="Seller Overview" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Seller Overview"
        description="Your listings, orders and revenue at a glance."
        action={
          <Link
            href="/dashboard/seller/listings/create"
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "gap-1.5"
            )}
          >
            Create Listing
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Listings"
          value={stats?.totalListings ?? 0}
          icon={<FolderOpen className="size-5" />}
          accent="primary"
          subtitle={`${stats?.activeListings ?? 0} active · ${stats?.pendingListings ?? 0} pending`}
        />
        <StatCard
          title="Total Revenue"
          value={formatBdt(stats?.totalRevenue ?? 0)}
          icon={<DollarSign className="size-5" />}
          accent="success"
          subtitle={`${stats?.paidOrders ?? 0} paid orders`}
        />
        <StatCard
          title="Total Orders"
          value={stats?.totalOrders ?? 0}
          icon={<ListOrdered className="size-5" />}
          accent="warning"
          subtitle={`${stats?.soldListings ?? 0} items sold`}
        />
        <StatCard
          title="Pending Shipments"
          value={stats?.pendingShipments ?? 0}
          icon={<Truck className="size-5" />}
          accent="destructive"
          subtitle="Orders awaiting dispatch"
        />
      </div>

      {/* Recent orders + trend */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="recent-sales-heading"
          className="card-surface lg:col-span-2"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2
              id="recent-sales-heading"
              className="text-sm font-semibold text-card-foreground"
            >
              Recent Orders
            </h2>
            <Link
              href="/dashboard/seller/sales"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View all
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>

          {stats?.recentOrders.length === 0 ? (
            <div className="px-5 py-8">
              <EmptyState
                title="No orders yet"
                description="Orders for your listings will appear here."
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {stats?.recentOrders.map((order) => (
                <li
                  key={order._id}
                  className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-accent/40"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-button)] bg-muted">
                    {order.listingId?.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={order.listingId.images[0]}
                        alt=""
                        className="size-full object-cover"
                      />
                    ) : (
                      <PackageCheck className="size-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {order.listingId?.title || "Listing removed"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.buyerId?.name || "Buyer"} ·{" "}
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="text-sm font-semibold text-foreground tabular-nums">
                      {formatBdt(order.amount)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={order.status} />
                    <StatusBadge status={order.paymentStatus} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="revenue-trend-heading"
          className="card-surface"
        >
          <div className="border-b border-border px-5 py-4">
            <h2
              id="revenue-trend-heading"
              className="text-sm font-semibold text-card-foreground"
            >
              Revenue Trend
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Last 12 months of paid sales
            </p>
          </div>
          <RevenueTrend points={stats?.salesTrend ?? []} />
        </section>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/dashboard/seller/listings"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "card-surface group h-auto justify-between gap-4 p-5 text-left transition-shadow hover:shadow-[var(--shadow-elevated)]"
          )}
        >
          <div>
            <p className="text-sm font-semibold text-card-foreground">
              Manage Listings
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Edit, price or remove your items
            </p>
          </div>
          <ArrowRight
            className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
        <Link
          href="/dashboard/seller/sales"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "card-surface group h-auto justify-between gap-4 p-5 text-left transition-shadow hover:shadow-[var(--shadow-elevated)]"
          )}
        >
          <div>
            <p className="text-sm font-semibold text-card-foreground">
              My Sales
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Ship orders and track payments
            </p>
          </div>
          <ArrowRight
            className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
        <Link
          href="/dashboard/seller/profile"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "card-surface group h-auto justify-between gap-4 p-5 text-left transition-shadow hover:shadow-[var(--shadow-elevated)]"
          )}
        >
          <div>
            <p className="text-sm font-semibold text-card-foreground">
              Business Profile
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Update contact details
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
