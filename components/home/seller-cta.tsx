import Link from "next/link"
import { ArrowRight, CheckCircle2, ShoppingBag, Store } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const SELLER_BENEFITS: readonly string[] = [
  "Free to list — start selling without upfront fees",
  "Admin verification builds buyer trust automatically",
  "Secure Stripe checkout handled end-to-end for you",
] as const

// Seller CTA band closing the home page (spec: "Seller CTA").
export function SellerCTA() {
  return (
    <section
      aria-labelledby="seller-cta-heading"
      className="bg-background py-14 sm:py-20"
    >
      <div className="container-app">
        <div className="flex flex-col items-start justify-between gap-8 rounded-[var(--radius-card)] border border-primary/25 bg-primary/5 p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="space-y-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-card px-3.5 py-1 text-xs font-semibold text-primary shadow-xs">
              <Store className="size-3.5" aria-hidden="true" />
              For Sellers
            </span>
            <h2
              id="seller-cta-heading"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Have something to sell?
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Turn unused electronics, furniture, and everyday essentials into
              income. Submit your seller application once — our admins handle
              the rest.
            </p>
            <ul className="space-y-2">
              {SELLER_BENEFITS.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2 text-sm text-foreground"
                >
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:shrink-0">
            <Link
              href="/become-seller"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "h-11 px-6 text-sm font-semibold"
              )}
            >
              Start Selling
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 px-6 text-sm font-semibold"
              )}
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              Browse Listings
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
