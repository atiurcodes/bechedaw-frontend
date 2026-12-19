import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Clock, MapPin, Tag } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import type { ProductListing } from "@/data/mock-listings"
import { cn } from "@/lib/utils"

interface ProductCardProps {
  listing: ProductListing
  className?: string
}

function formatBdtPrice(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

export function ProductCard({ listing, className }: ProductCardProps) {
  const isNew = listing.condition === "New" || listing.condition === "Like New"

  return (
    <article
      className={cn(
        "card-surface group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md",
        className
      )}
    >
      {/* Product Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-secondary">
        <Image
          src={listing.imageUrl}
          alt={listing.imageAlt}
          fill
          unoptimized
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-[var(--radius-button)] border border-border bg-card/95 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-xs">
            <Tag className="size-3 text-primary" aria-hidden="true" />
            {listing.category}
          </span>

          <span
            className={cn(
              "rounded-[var(--radius-button)] border px-2.5 py-1 text-xs font-semibold shadow-sm",
              isNew
                ? "border-success bg-success text-success-foreground"
                : "border-border bg-card/95 text-foreground backdrop-blur-xs"
            )}
          >
            {listing.condition}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3.5">
          <div className="space-y-2">
            <h3 className="line-clamp-2 text-base leading-snug font-semibold text-card-foreground transition-colors group-hover:text-primary">
              <Link
                href={`/listings/${listing.id}`}
                className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {listing.title}
              </Link>
            </h3>
            <p className="text-xl font-bold tracking-tight text-primary">
              {formatBdtPrice(listing.price)}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin
                className="size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{listing.location}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{listing.postedAt}</span>
            </span>
          </div>
        </div>

        <div className="mt-5">
          <Link
            href={`/listings/${listing.id}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "w-full justify-between group-hover:border-primary/45 group-hover:bg-accent/50"
            )}
          >
            <span>View Details</span>
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  )
}
