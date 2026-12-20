"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, CheckCircle2, PackageCheck, Truck } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"
import { orderStatusUrl } from "@/lib/order-actions"
import { cn } from "@/lib/utils"

interface SellerOrder {
  _id: string
  amount: number
  status: string
  paymentStatus: string
  shippingAddress: string
  createdAt: string
  listingId: { title: string; images: string[] } | null
  buyerId: { name: string; email: string } | null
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

export default function SellerSalesPage() {
  const router = useRouter()
  const [orders, setOrders] = React.useState<SellerOrder[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [reloadKey, setReloadKey] = React.useState(0)

  const [actionId, setActionId] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<SellerOrder[]>("/api/orders/my-sales", {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setOrders(res.data)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load your sales."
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

  async function handleStatusUpdate(orderId: string, status: string) {
    setActionId(orderId)
    setNotice(null)
    try {
      await apiFetch(orderStatusUrl(orderId, status), {
        method: "PATCH",
        body: { status },
        requireAuth: true,
      })
      setNotice(`Order marked as ${status}.`)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : "Could not update order."
      )
    } finally {
      setActionId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="My Sales" />
        <TableSkeleton rows={5} />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="My Sales" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  const pendingShipment = orders.filter(
    (o) => o.status === "confirmed" && o.paymentStatus === "paid"
  )
  const readyToShip = orders.filter((o) => o.status === "pending")

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Sales"
        description="Orders placed for your listings. Ship paid orders promptly."
      />

      {notice && (
        <p
          role="status"
          className="rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success"
        >
          {notice}
        </p>
      )}

      {/* Workflow hint */}
      {(pendingShipment.length > 0 || readyToShip.length > 0) && (
        <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-primary/20 bg-primary/5 p-4">
          <Truck
            className="mt-0.5 size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div className="text-sm text-foreground">
            <p className="font-semibold">
              {pendingShipment.length > 0
                ? `${pendingShipment.length} order(s) ready to ship`
                : "You have new orders"}
            </p>
            <p className="mt-0.5 text-muted-foreground">
              Mark confirmed orders as shipped once you dispatch them.
              Delivery can be confirmed by you or the buyer.
            </p>
          </div>
        </div>
      )}

      {orders.length === 0 ? (
        <EmptyState
          title="No sales yet"
          description="When buyers purchase your listings, the orders will appear here."
          actionLabel="Manage Listings"
          onAction={() => router.push("/dashboard/seller/listings")}
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Product
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Buyer
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Date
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
                <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => {
                const canShip =
                  order.status === "confirmed" &&
                  order.paymentStatus === "paid"
                const canDeliver = order.status === "shipped"
                const isBusy = actionId === order._id

                return (
                  <tr
                    key={order._id}
                    className="transition-colors hover:bg-accent/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-button)] bg-muted">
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
                        <span className="font-medium text-foreground">
                          {order.listingId?.title || "Listing removed"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-foreground">
                        {order.buyerId?.name || "Unknown"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.buyerId?.email}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(order.createdAt)}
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
                    <td className="px-4 py-3 text-right">
                      {canShip ? (
                        <Button
                          type="button"
                          size="sm"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusUpdate(order._id, "shipped")
                          }
                          className="gap-1"
                        >
                          <Truck className="size-3.5" aria-hidden="true" />
                          {isBusy ? "Updating..." : "Mark Shipped"}
                        </Button>
                      ) : canDeliver ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusUpdate(order._id, "delivered")
                          }
                          className="gap-1"
                        >
                          <CheckCircle2
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          {isBusy ? "Updating..." : "Mark Delivered"}
                        </Button>
                      ) : (
                        <Link
                          href={`/dashboard/user/orders/${order._id}`}
                          className={cn(
                            buttonVariants({
                              variant: "outline",
                              size: "sm",
                            }),
                            "gap-1"
                          )}
                        >
                          Details
                          <ArrowRight
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      )}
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
