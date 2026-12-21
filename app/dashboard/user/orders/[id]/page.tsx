"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Package,
  Star,
  Truck,
} from "lucide-react"
import { toast } from "react-toastify"

import { StatusBadge } from "@/components/dashboard/status-badge"
import {
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"
import { orderStatusUrl } from "@/lib/order-actions"
import { openOrderReceipt } from "@/lib/receipt"
import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

interface OrderDetails {
  _id: string
  amount: number
  status: string
  paymentStatus: string
  shippingAddress: string
  createdAt: string
  listingId: {
    _id: string
    title: string
    images: string[]
    price: number
    condition: string
    location: string
  } | null
  sellerId: { name: string; email: string; businessName?: string } | null
  buyerId: { name: string; email: string } | null
}

const TIMELINE_STEPS = [
  { key: "pending", label: "Order Placed", icon: Package },
  { key: "confirmed", label: "Payment Confirmed", icon: CheckCircle2 },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
]

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>()
  const { data: session } = useSession()

  // Sellers reach this page from My Purchases; buyers from My Orders.
  const currentUser = session?.user as { role?: string } | undefined
  const isSeller = currentUser?.role === "seller"
  const ordersHref = isSeller
    ? "/dashboard/seller/purchases"
    : "/dashboard/user/orders"
  const ordersLabel = isSeller ? "My Purchases" : "My Orders"

  const [order, setOrder] = React.useState<OrderDetails | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [actionLoading, setActionLoading] = React.useState(false)
  const [isPaying, setIsPaying] = React.useState(false)
  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<OrderDetails>(`/api/orders/${params.id}`, {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setOrder(res.data)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load order details."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [params.id, reloadKey])

  async function handleStatusUpdate(status: string) {
    setActionLoading(true)
    try {
      await apiFetch(orderStatusUrl(params.id, status), {
        method: "PATCH",
        body: { status },
        requireAuth: true,
      })
      toast.success(`Order marked as ${status}.`)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Action could not be completed."
      )
    } finally {
      setActionLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Order Details" />
        <TableSkeleton rows={3} />
      </div>
    )
  }

  if (errorMessage || !order) {
    return (
      <div className="space-y-6">
        <PageHeader title="Order Details" />
        <ErrorState
          message={errorMessage || "Order not found."}
          onRetry={() => {
            setErrorMessage(null)
            setIsLoading(true)
            setReloadKey((k) => k + 1)
          }}
        />
      </div>
    )
  }

  const currentStepIndex = TIMELINE_STEPS.findIndex(
    (s) => s.key === order.status
  )
  const canMarkDelivered = order.status === "shipped"
  const isDelivered = order.status === "delivered"
  const canPayNow =
    order.status === "pending" &&
    order.paymentStatus === "unpaid"

  async function handlePayNow() {
    setIsPaying(true)
    try {
      const res = await apiFetch<{ url: string }>(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          body: { orderId: order!._id },
          requireAuth: true,
        }
      )
      window.location.href = res.data.url
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not start checkout."
      )
      setIsPaying(false)
    }
  }

  function handleReceipt() {
    if (!order) return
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
      <div>
        <Link
          href={ordersHref}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back to {ordersLabel}</span>
        </Link>
      </div>

      <PageHeader
        title="Order Details"
        description={`Order #${order._id.slice(-8).toUpperCase()}`}
        action={<StatusBadge status={order.status} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main info */}
        <div className="space-y-6 lg:col-span-2">
          {/* Listing */}
          <section className="card-surface p-5">
            <h2 className="text-sm font-semibold text-card-foreground">
              Product
            </h2>
            <div className="mt-3 flex items-start gap-4">
              <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-button)] bg-muted">
                {order.listingId?.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={order.listingId.images[0]}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <Package className="size-6 text-muted-foreground" />
                )}
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-foreground">
                  {order.listingId?.title || "Listing removed"}
                </p>
                <p className="text-sm text-muted-foreground capitalize">
                  {order.listingId?.condition} ·{" "}
                  {order.listingId?.location}
                </p>
                <p className="text-lg font-bold text-primary tabular-nums">
                  ৳{order.amount.toLocaleString("en-BD")}
                </p>
              </div>
            </div>
          </section>

          {/* Timeline */}
          <section className="card-surface p-5">
            <h2 className="text-sm font-semibold text-card-foreground">
              Order Timeline
            </h2>
            <ol className="mt-4 space-y-0">
              {TIMELINE_STEPS.map((step, index) => {
                const isCompleted = index <= currentStepIndex
                const isCurrent = index === currentStepIndex
                const Icon = step.icon
                return (
                  <li key={step.key} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div
                        className={cn(
                          "flex size-8 items-center justify-center rounded-full border-2",
                          isCompleted
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground"
                        )}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </div>
                      {index < TIMELINE_STEPS.length - 1 && (
                        <div
                          className={cn(
                            "w-0.5 flex-1 min-h-6",
                            index < currentStepIndex
                              ? "bg-primary"
                              : "bg-border"
                          )}
                        />
                      )}
                    </div>
                    <div className="pb-5">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          isCompleted
                            ? "text-foreground"
                            : "text-muted-foreground"
                        )}
                      >
                        {step.label}
                      </p>
                      {isCurrent && (
                        <p className="text-xs text-muted-foreground">
                          Current status
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Summary */}
          <section className="card-surface p-5">
            <h2 className="text-sm font-semibold text-card-foreground">
              Summary
            </h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Amount</dt>
                <dd className="font-semibold text-foreground tabular-nums">
                  ৳{order.amount.toLocaleString("en-BD")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Payment</dt>
                <dd>
                  <StatusBadge status={order.paymentStatus} />
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Order Date</dt>
                <dd className="text-foreground">
                  {formatDate(order.createdAt)}
                </dd>
              </div>
            </dl>
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-xs font-medium text-muted-foreground">
                Shipping Address
              </p>
              <p className="mt-1 text-sm text-foreground">
                {order.shippingAddress}
              </p>
            </div>
            {order.sellerId && (
              <div className="mt-4 border-t border-border pt-4">
                <p className="text-xs font-medium text-muted-foreground">
                  Seller
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {order.sellerId.businessName || order.sellerId.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {order.sellerId.email}
                </p>
              </div>
            )}
          </section>

          {/* Actions */}
          <section className="card-surface space-y-3 p-5">
            <h2 className="text-sm font-semibold text-card-foreground">
              Actions
            </h2>

            {canPayNow && (
              <Button
                type="button"
                className="w-full"
                disabled={isPaying}
                onClick={handlePayNow}
              >
                {isPaying
                  ? "Redirecting to Stripe..."
                  : "Pay Now"}
              </Button>
            )}

            {canMarkDelivered && (
              <Button
                type="button"
                className="w-full"
                disabled={actionLoading}
                onClick={() => handleStatusUpdate("delivered")}
              >
                {actionLoading
                  ? "Processing..."
                  : "Mark as Delivered"}
              </Button>
            )}

            {isDelivered && (
              <Link
                href="/dashboard/user/reviews"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "w-full gap-2"
                )}
              >
                <Star className="size-4" aria-hidden="true" />
                Leave a Review
              </Link>
            )}

            {order.paymentStatus === "paid" && (
              <Button
                type="button"
                variant="outline"
                className="w-full gap-2"
                onClick={handleReceipt}
              >
                <Download className="size-4" aria-hidden="true" />
                Download Receipt
              </Button>
            )}

            <Link
              href={ordersHref}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "w-full"
              )}
            >
              Back to {ordersLabel}
            </Link>
          </section>
        </div>
      </div>
    </div>
  )
}
