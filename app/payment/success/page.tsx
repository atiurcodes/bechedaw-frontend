"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ShoppingBag,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"
import { useSession } from "@/lib/auth-client"

interface VerifyResult {
  paid: boolean
  orderId: string
  status: string
  paymentStatus: string
}

type VerifyState =
  | "verifying"
  | "paid"
  | "pending"
  | "error"

function SuccessContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")
  const { data: session, isPending: isSessionPending } = useSession()

  // Booleans keep effect deps stable across session object identity changes.
  const isAuthed = Boolean(session)
  const authResolved = !isSessionPending

  const [state, setState] = React.useState<VerifyState>(() =>
    sessionId ? "verifying" : "error"
  )
  const [result, setResult] = React.useState<VerifyResult | null>(
    null
  )
  const [errorMessage, setErrorMessage] = React.useState<
    string | null
  >(() =>
    sessionId ? null : "Missing checkout session reference."
  )
  const [isUnauthorized, setIsUnauthorized] = React.useState(false)
  const [attempt, setAttempt] = React.useState(0)

  // Spec (ROUTING_AND_PAGES §2): /payment/success is for authenticated
  // buyers — logged-out visitors are sent to /login once auth resolves.
  React.useEffect(() => {
    if (!authResolved || isAuthed) return
    router.replace("/login")
  }, [authResolved, isAuthed, router])

  React.useEffect(() => {
    // Wait for session hydration before verifying so a signed-in buyer
    // never gets a spurious 401, and a signed-out one never fires the call.
    if (!sessionId || !isAuthed) return

    let cancelled = false

    apiFetch<VerifyResult>(
      `/api/payments/verify/${encodeURIComponent(sessionId)}`,
      { requireAuth: true }
    )
      .then((res) => {
        if (cancelled) return
        setResult(res.data)
        setState(res.data.paid ? "paid" : "pending")
        setIsUnauthorized(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        if (err instanceof ApiError && err.status === 401) {
          setIsUnauthorized(true)
        }
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not verify the payment."
        )
        setState("error")
      })

    return () => {
      cancelled = true
    }
  }, [sessionId, attempt, isAuthed])

  function handleRetry() {
    setState("verifying")
    setErrorMessage(null)
    setAttempt((prev) => prev + 1)
  }

  // Skeleton while the session hydrates (No Premature Redirect rule),
  // then the verifying state once the API call is actually in flight.
  if (isSessionPending || state === "verifying") {
    return (
      <CheckoutShell>
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <div className="size-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-card-foreground">
              Confirming your payment...
            </h1>
            <p className="text-sm text-muted-foreground">
              This usually takes a few seconds.
            </p>
          </div>
        </div>
      </CheckoutShell>
    )
  }

  if (state === "paid") {
    return (
      <CheckoutShell>
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <CheckCircle2
            className="size-14 text-success"
            aria-hidden="true"
          />
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-card-foreground">
              Payment successful!
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Your order has been confirmed. The seller will
              prepare it for shipping soon.
            </p>
            {result?.orderId && (
              <p className="text-xs text-muted-foreground">
                Order ID:{" "}
                <span className="font-mono font-medium text-foreground">
                  {result.orderId}
                </span>
              </p>
            )}
          </div>

          <div className="flex w-full flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
            <Link
              href={
                result?.orderId
                  ? `/dashboard/user/orders/${result.orderId}`
                  : "/dashboard/user/orders"
              }
              className={buttonVariants({ variant: "default" })}
            >
              View My Order
            </Link>
            <Link
              href="/listings"
              className={buttonVariants({ variant: "outline" })}
            >
              <ShoppingBag className="mr-2 size-4" aria-hidden="true" />
              Continue Shopping
            </Link>
          </div>
        </div>
      </CheckoutShell>
    )
  }

  if (state === "pending") {
    return (
      <CheckoutShell>
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <Clock
            className="size-14 text-primary"
            aria-hidden="true"
          />
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-card-foreground">
              Payment received, confirmation pending
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Stripe has not marked this session as paid yet. If you
              completed the payment, confirmation will arrive
              shortly.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-button)] border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            Check again
          </button>
        </div>
      </CheckoutShell>
    )
  }

  return (
    <CheckoutShell>
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <AlertCircle
          className="size-14 text-destructive"
          aria-hidden="true"
        />
        <div className="space-y-1.5">
          <h1 className="text-xl font-bold text-card-foreground">
            {isUnauthorized
              ? "Sign in required"
              : "Could not verify payment"}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {errorMessage ||
              "Something went wrong while verifying your payment."}
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          {isUnauthorized ? (
            <Link
              href="/login"
              className={buttonVariants({ variant: "default" })}
            >
              Sign In
            </Link>
          ) : (
            sessionId && (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex h-10 items-center justify-center rounded-[var(--radius-button)] bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Try again
              </button>
            )
          )}
          <Link
            href="/"
            className={buttonVariants({ variant: "outline" })}
          >
            Back to Home
          </Link>
        </div>
      </div>
    </CheckoutShell>
  )
}

function CheckoutShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="bg-background py-16 sm:py-24">
      <div className="container-app">
        <div className="card-surface mx-auto max-w-lg p-8 shadow-md">
          {children}
        </div>
      </div>
    </main>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <React.Suspense
      fallback={
        <main className="bg-background py-16 sm:py-24">
          <div className="container-app">
            <div className="card-surface mx-auto flex min-h-64 max-w-lg items-center justify-center p-8 shadow-md">
              <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          </div>
        </main>
      }
    >
      <SuccessContent />
    </React.Suspense>
  )
}
