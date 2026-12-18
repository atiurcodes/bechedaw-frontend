import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { ProductCard } from "@/components/listings/product-card"
import { buttonVariants } from "@/components/ui/button"
import { MOCK_LATEST_LISTINGS } from "@/data/mock-listings"
import { cn } from "@/lib/utils"

export function LatestListings() {
  return (
    <section
      aria-labelledby="latest-listings-heading"
      className="border-b border-border bg-background py-14 sm:py-20"
    >
      <div className="container-app space-y-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Freshly Listed
            </p>
            <h2
              id="latest-listings-heading"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Latest Listings
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explore recently added products from our community.
            </p>
          </div>

          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "shrink-0"
            )}
          >
            View All Listings
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {MOCK_LATEST_LISTINGS.map((listing) => (
            <ProductCard key={listing.id} listing={listing} />
          ))}
        </div>
      </div>
    </section>
  )
}
