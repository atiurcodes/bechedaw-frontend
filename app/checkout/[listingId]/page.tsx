"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowLeft,
  Lock,
  ShieldCheck,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import type { ListingItem } from "@/types/marketplace"

interface ExistingOrder {
  _id: string
  listingId: string | { _id: string }
  status: string
  paymentStatus: string
  shippingAddress: string
}

const inputClass =
  "w-full rounded-[var(--radius-button)] border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"

function formatPrice(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

export default function CheckoutPage() {
  const params = useParams<{ listingId: string }>()
  const listingId = params.listingId
  const router = useRouter()
  const { data: session, isPending } = useSession()

  const [listing, setListing] = React.useState<ListingItem | null>(null)
  const [existingOrder, setExistingOrder] =
    React.useState<ExistingOrder | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [address, setAddress] = React.useState("")
  const [formError, setFormError] = React.useState<string | null>(null)
  const [isRedirecting, setIsRedirecting] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<ListingItem>(`/api/listings/${listingId}`)
      .then((result) => {
        if (cancelled) return
        setListing(result.data)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error ? err.message : "Listing not found."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [listingId])

  // Reuse a previously created unpaid order instead of duplicating it
  // when the buyer cancels Stripe and comes back.
  React.useEffect(() => {
    if (!session?.user) return
    let cancelled = false

    apiFetch<ExistingOrder[]>("/api/orders/my-orders", { requireAuth: true })
      .then((result) => {
        if (cancelled) return
        const match = result.data.find((order) => {
          const orderListingId =
            typeof order.listingId === "string"
              ? order.listingId
              : order.listingId?._id
          return (
            orderListingId === listingId &&
            order.status === "pending" &&
            order.paymentStatus === "unpaid"
          )
        })
        if (match) {
          setExistingOrder(match)
          setAddress(match.shippingAddress)
        }
      })
      .catch(() => {
        // Non-fatal: a fresh order will be created at checkout instead.
      })

    return () => {
      cancelled = true
    }
  }, [listingId, session?.user])

  React.useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login")
    }
  }, [isPending, session?.user, router])

  async function handlePay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!session?.user) {
      router.push("/login")
      return
    }

    if (address.trim().length < 10) {
      setFormError(
        "Shipping address must be at least 10 characters."
      )
      return
    }

    setFormError(null)
    setIsRedirecting(true)

    try {
      let orderId = existingOrder?._id

      if (!orderId) {
        const created = await apiFetch<{ _id: string }>(
          "/api/orders",
          {
            method: "POST",
            body: {
              listingId,
              shippingAddress: address.trim(),
            },
            requireAuth: true,
          }
        )
        orderId = created.data._id
      }

      const checkout = await apiFetch<{ url: string }>(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          body: { orderId },
          requireAuth: true,
        }
      )

      window.location.href = checkout.data.url
    } catch (err: unknown) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Could not start checkout. Please try again."
      )
      setIsRedirecting(false)
    }
  }

  if (isPending || (!session?.user && !isLoading)) {
    return (
      <main className="bg-background py-10 sm:py-14">
        <div className="container-app space-y-6">
          <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="h-72 animate-pulse rounded-[var(--radius-card)] bg-muted lg:col-span-7" />
            <div className="h-72 animate-pulse rounded-[var(--radius-card)] bg-muted lg:col-span-5" />
          </div>
        </div>
      </main>
    )
  }

  if (isLoading) {
    return (
      <main className="bg-background py-10 sm:py-14">
        <div className="container-app space-y-6">
          <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="h-72 animate-pulse rounded-[var(--radius-card)] bg-muted lg:col-span-7" />
            <div className="h-72 animate-pulse rounded-[var(--radius-card)] bg-muted lg:col-span-5" />
          </div>
        </div>
      </main>
    )
  }

  if (errorMessage || !listing) {
    return (
      <main className="bg-background py-16 sm:py-24">
        <div className="container-app">
          <div className="card-surface mx-auto max-w-lg p-8 text-center shadow-md">
            <AlertCircle
              className="mx-auto mb-3 size-10 text-destructive"
              aria-hidden="true"
            />
            <h1 className="text-2xl font-bold text-card-foreground">
              Listing Unavailable
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {errorMessage ||
                "This listing could not be found."}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/listings"
                className={buttonVariants({ variant: "default" })}
              >
                Browse Listings
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const isSold = listing.status === "sold"
  const isOrderable = ["active", "approved"].includes(listing.status)

  return (
    <main className="bg-background py-10 sm:py-14">
      <div className="container-app space-y-6">
        <Link
          href={`/listings/${listing._id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back to listing</span>
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Confirm your shipping address, then pay securely.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Shipping form */}
          <div className="space-y-6 lg:col-span-7">
            <form
              onSubmit={handlePay}
              className="card-surface space-y-5 p-6"
            >
              <div className="flex items-center gap-2 border-b border-border pb-4">
                <ShieldCheck
                  className="size-4 text-primary"
                  aria-hidden="true"
                />
                <h2 className="text-sm font-semibold text-card-foreground">
                  Shipping Address
                </h2>
              </div>

              {formError && (
                <div className="flex items-center gap-2 rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                  <AlertCircle
                    className="size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-address"
                  className="text-sm font-semibold text-card-foreground"
                >
                  Full delivery address
                </label>
                <textarea
                  id="checkout-address"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value)
                    setFormError(null)
                  }}
                  rows={4}
                  disabled={isRedirecting}
                  placeholder="House, road, area, city, district — e.g. House 12, Road 5, Dhanmondi, Dhaka 1205"
                  className={cn(
                    inputClass,
                    "min-h-28 resize-none",
                    isRedirecting && "opacity-70"
                  )}
                />
                <p className="text-xs text-muted-foreground">
                  Minimum 10 characters. The seller ships to this
                  address.
                </p>
              </div>

              <div className="rounded-[var(--radius-button)] border border-border bg-muted/50 p-4">
                <div className="flex items-start gap-2.5">
                  <Lock
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                />
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    You will be redirected to{" "}
                    <span className="font-semibold text-foreground">
                      Stripe
                    </span>{" "}
                    to complete the payment. Your card details are
                    never stored on Bechedaw. The order is only
                    confirmed once Stripe verifies the payment.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isRedirecting || isSold || !isOrderable}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRedirecting ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    <span>Redirecting to Stripe...</span>
                  </>
                ) : (
                  <>
                    <Lock className="size-4" aria-hidden="true" />
                    <span>
                      Pay {formatPrice(listing.price)}
                    </span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-5">
            <div className="card-surface space-y-4 p-6 lg:sticky lg:top-24">
              <h2 className="text-sm font-semibold text-card-foreground">
                Order Summary
              </h2>

              <div className="flex gap-4 border-b border-border pb-4">
                <div className="size-16 shrink-0 overflow-hidden rounded-[var(--radius-card)] bg-muted">
                  {listing.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={listing.images[0]}
                      alt={listing.title}
                      className="size-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="truncate text-sm font-semibold text-card-foreground">
                    {listing.title}
                  </p>
                  <p className="text-xs capitalize text-muted-foreground">
                    {listing.condition.replace("-", " ")} ·{" "}
                    {listing.location}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    Item price
                  </span>
                  <span className="font-medium text-foreground">
                    {formatPrice(listing.price)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    Service fee
                  </span>
                  <span className="font-medium text-foreground">
                    {formatPrice(0)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3 text-base">
                  <span className="font-semibold text-card-foreground">
                    Total
                  </span>
                  <span className="font-bold text-primary">
                    {formatPrice(listing.price)}
                  </span>
                </div>
              </div>

              {isSold && (
                <div className="rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                  This item has already been sold.
                </div>
              )}

              {!isSold && !isOrderable && (
                <div className="rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                  This listing is not available for purchase.
                </div>
              )}

              {existingOrder && (
                <div className="rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success">
                  Unpaid order found — we will continue where you
                  left off.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
