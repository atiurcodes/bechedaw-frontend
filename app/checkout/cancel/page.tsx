"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { XCircle } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

function CancelContent() {
  const searchParams = useSearchParams()
  const listingId = searchParams.get("listingId")

  return (
    <main className="bg-background py-16 sm:py-24">
      <div className="container-app">
        <div className="card-surface mx-auto max-w-lg p-8 text-center shadow-md">
          <XCircle
            className="mx-auto mb-3 size-14 text-muted-foreground"
            aria-hidden="true"
          />
          <h1 className="text-2xl font-bold text-card-foreground">
            Payment cancelled
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            You have not been charged. Your order stays unpaid —
            you can retry the payment whenever you are ready.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            {listingId && (
              <Link
                href={`/checkout/${listingId}`}
                className={buttonVariants({ variant: "default" })}
              >
                Try Payment Again
              </Link>
            )}
            <Link
              href={listingId ? `/listings/${listingId}` : "/listings"}
              className={buttonVariants({ variant: "outline" })}
            >
              Back to Listing
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function CheckoutCancelPage() {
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
      <CancelContent />
    </React.Suspense>
  )
}
