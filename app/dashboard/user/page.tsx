"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Heart,
  ListOrdered,
  Star,
  Wallet,
} from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import {
  EmptyState,
  ErrorState,
  StatCardSkeleton,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { StatCard } from "@/components/dashboard/stat-card"
import { buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

interface RecentOrder {
  _id: string
  amount: number
  status: string
  paymentStatus: string
  createdAt: string
  listingId: { title: string; images: string[] } | null
}

interface RecentReview {
  _id: string
  rating: number
  comment: string
  createdAt: string
  listingId: { title: string } | null
}

interface UserStats {
  totalOrders: number
  totalSpent: number
  wishlistCount: number
  recentOrders: RecentOrder[]
  recentReviews: RecentReview[]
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

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export default function UserDashboardOverview() {
  const router = useRouter()
  const { data: session } = useSession()
  const [stats, setStats] = React.useState<UserStats | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [reloadKey, setReloadKey] = React.useState(0)

  const userName =
    (session?.user as { name?: string } | undefined)?.name || "there"

  function handleBrowseListings() {
    router.push("/listings")
  }

  React.useEffect(() => {
    let cancelled = false

    apiFetch<UserStats>("/api/analytics/user", {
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
            : "Failed to load dashboard stats."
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

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-muted-foreground">
            {getGreeting()},
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {userName} 👋
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Here&apos;s what&apos;s happening with your account
        </p>
      </div>

      {isLoading ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
        </>
      ) : errorMessage ? (
        <ErrorState
          message={errorMessage}
          onRetry={handleRetry}
        />
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              title="Total Orders"
              value={stats?.totalOrders ?? 0}
              icon={<ListOrdered className="size-5" />}
              accent="primary"
              subtitle="Orders placed to date"
            />
            <StatCard
              title="Amount Spent"
              value={formatBdt(stats?.totalSpent ?? 0)}
              icon={<Wallet className="size-5" />}
              accent="success"
              subtitle="Total paid amount"
            />
            <StatCard
              title="Wishlist"
              value={stats?.wishlistCount ?? 0}
              icon={<Heart className="size-5" />}
              accent="warning"
              subtitle="Saved listings"
            />
          </div>

          {/* Recent Orders + Reviews */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Recent Orders */}
            <section
              aria-labelledby="recent-orders-heading"
              className="card-surface lg:col-span-2"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2
                  id="recent-orders-heading"
                  className="text-sm font-semibold text-card-foreground"
                >
                  Recent Orders
                </h2>
                <Link
                  href="/dashboard/user/orders"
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
                    description="When you place orders, they will appear here."
                    actionLabel="Browse Listings"
                    onAction={handleBrowseListings}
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
                          <ListOrdered className="size-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {order.listingId?.title || "Listing removed"}
                        </p>
                        <p className="text-xs text-muted-foreground">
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

            {/* Recent Reviews */}
            <section
              aria-labelledby="recent-reviews-heading"
              className="card-surface"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2
                  id="recent-reviews-heading"
                  className="text-sm font-semibold text-card-foreground"
                >
                  Recent Reviews
                </h2>
                <Link
                  href="/dashboard/user/reviews"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  View all
                  <ArrowRight className="size-3" aria-hidden="true" />
                </Link>
              </div>

              {stats?.recentReviews.length === 0 ? (
                <div className="px-5 py-8">
                  <EmptyState
                    title="No reviews yet"
                    description="Review your delivered orders to share feedback."
                  />
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {stats?.recentReviews.map((review) => (
                    <li key={review._id} className="px-5 py-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium text-foreground">
                          {review.listingId?.title || "Listing"}
                        </p>
                        <span className="flex shrink-0 items-center gap-0.5 text-xs font-semibold text-warning">
                          <Star
                            className="size-3.5 fill-current"
                            aria-hidden="true"
                          />
                          {review.rating}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {review.comment}
                      </p>
                      <p className="mt-1.5 text-[11px] text-muted-foreground/70">
                        {formatDate(review.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "card-surface group h-auto justify-between gap-4 p-5 text-left transition-shadow hover:shadow-[var(--shadow-elevated)]"
              )}
            >
              <div>
                <p className="text-sm font-semibold text-card-foreground">
                  Continue Shopping
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Discover pre-owned deals near you
                </p>
              </div>
              <ArrowRight
                className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1"
                aria-hidden="true"
            />
            </Link>
            <Link
              href="/dashboard/user/become-seller"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "card-surface group h-auto justify-between gap-4 p-5 text-left transition-shadow hover:shadow-[var(--shadow-elevated)]"
              )}
            >
              <div>
                <p className="text-sm font-semibold text-card-foreground">
                  Become a Seller
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Start selling your pre-owned items
                </p>
              </div>
              <ArrowRight
                className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1"
                aria-hidden="true"
            />
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
