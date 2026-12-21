"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Star } from "lucide-react"
import { toast } from "react-toastify"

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
import { openOrderReceipt } from "@/lib/receipt"
import { cn } from "@/lib/utils"

interface Order {
  _id: string
  amount: number
  status: string
  paymentStatus: string
  createdAt: string
  listingId: { title: string; images: string[]; _id: string } | null
}

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export default function MyOrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = React.useState<Order[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [reloadKey, setReloadKey] = React.useState(0)
  const [actionId, setActionId] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<Order[]>("/api/orders/my-orders", { requireAuth: true })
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
            : "Failed to load orders."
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

  async function handleMarkDelivered(orderId: string) {
    setActionId(orderId)
    try {
      await apiFetch(orderStatusUrl(orderId, "delivered"), {
        method: "PATCH",
        body: { status: "delivered" },
        requireAuth: true,
      })
      toast.success("Order marked as delivered.")
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not update order."
      )
    } finally {
      setActionId(null)
    }
  }

  function handleReceipt(order: Order) {
    const opened = openOrderReceipt({
      orderId: order._id,
      title: order.listingId?.title || "Listing",
      amount: order.amount,
      createdAt: order.createdAt,
      paymentStatus: order.paymentStatus,
      status: order.status,
    })
    if (!opened) {
      toast.error("Allow popups to open your receipt.")
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Orders"
        description="Track and manage all your purchases."
      />

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : errorMessage ? (
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="You haven't placed any orders yet. Start browsing the marketplace!"
          actionLabel="Browse Listings"
          onAction={() => router.push("/listings")}
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Product
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Order ID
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
              {orders.map((order) => (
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
                        ) : null}
                      </div>
                      <span className="font-medium text-foreground">
                        {order.listingId?.title || "Listing removed"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      title={order._id}
                      className="font-mono text-xs text-muted-foreground"
                    >
                      #{order._id.slice(-8).toUpperCase()}
                    </span>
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
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {order.status === "shipped" && (
                        <Button
                          type="button"
                          size="sm"
                          disabled={actionId === order._id}
                          onClick={() => handleMarkDelivered(order._id)}
                        >
                          {actionId === order._id
                            ? "Saving…"
                            : "Mark Delivered"}
                        </Button>
                      )}

                      {order.status === "delivered" && (
                        <Link
                          href="/dashboard/user/reviews"
                          className={cn(
                            buttonVariants({
                              variant: "default",
                              size: "sm",
                            }),
                            "gap-1"
                          )}
                        >
                          <Star
                            className="size-3.5 fill-current"
                            aria-hidden="true"
                          />
                          Leave Review
                        </Link>
                      )}

                      {order.paymentStatus === "paid" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleReceipt(order)}
                        >
                          Receipt
                        </Button>
                      )}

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
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
