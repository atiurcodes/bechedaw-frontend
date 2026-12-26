"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Lock,
  Search,
  Sparkles,
  Store,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const QUICK_SEARCH_TAGS = [
  "Electronics",
  "Furniture",
  "Vehicles",
  "Books",
  "Fashion",
] as const

export function HeroSection() {
  const router = useRouter()
  const [query, setQuery] = React.useState("")

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = query.trim()
    if (trimmed) {
      router.push(`/listings?search=${encodeURIComponent(trimmed)}`)
    } else {
      router.push("/listings")
    }
  }

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-border bg-background"
    >
      {/* Subtle warm ambient accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_75%_55%_at_70%_0%,color-mix(in_srgb,var(--primary)_9%,transparent),transparent)]"
      />

      <div className="container-app py-14 sm:py-18 lg:py-22">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Multi-Vendor Marketplace Info + Search + CTAs */}
          <div className="flex flex-col items-start gap-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-xs">
              <Store className="size-4 text-primary" aria-hidden="true" />
              <span>Multi-Vendor Community Marketplace</span>
            </div>

            <div className="space-y-4">
              <h1
                id="hero-heading"
                className="text-4xl font-bold tracking-[-0.025em] text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]"
              >
                Buy &amp; sell pre-owned goods from{" "}
                <span className="text-primary">verified local sellers.</span>
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Compare listings from independent community sellers in one
                organized marketplace—backed by admin seller verification,
                moderated listings, and secure Stripe checkout.
              </p>
            </div>

            {/* Marketplace Hero Search Bar */}
            <form
              onSubmit={handleSearch}
              role="search"
              aria-label="Search marketplace products"
              className="flex w-full max-w-xl flex-col gap-2 rounded-[var(--radius-card)] border border-border bg-card p-2 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="relative flex flex-1 items-center">
                <Search
                  className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search phones, furniture, bikes, books..."
                  aria-label="Search marketplace products"
                  className="h-10 w-full rounded-[var(--radius-button)] bg-transparent pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="h-10 shrink-0 px-5 font-semibold"
              >
                Search Marketplace
              </Button>
            </form>

            {/* Quick Category Chips */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-muted-foreground">
                Popular:
              </span>
              {QUICK_SEARCH_TAGS.map((tag) => (
                <Link
                  key={tag}
                  href={`/listings?search=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground transition-colors hover:border-primary/45 hover:bg-accent hover:text-accent-foreground"
                >
                  {tag}
                </Link>
              ))}
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row sm:items-center">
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
                Explore Listings
              </Link>
            </div>

            {/* Trust Strip */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-border pt-5 text-xs font-medium text-muted-foreground sm:text-sm">
              <span className="inline-flex items-center gap-2 text-foreground">
                <BadgeCheck className="size-4 text-primary" aria-hidden="true" />
                Admin-Approved Sellers
              </span>
              <span className="inline-flex items-center gap-2 text-foreground">
                <Lock className="size-4 text-primary" aria-hidden="true" />
                Server-Verified Stripe Payments
              </span>
              <span className="inline-flex items-center gap-2 text-foreground">
                <Sparkles className="size-4 text-primary" aria-hidden="true" />
                AI Shopping Assistant
              </span>
            </div>
          </div>

          {/* Right: Studio Cutout Hero Image on Theme-Aware Backdrop */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-md">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_60%_45%,color-mix(in_srgb,var(--primary)_12%,transparent),transparent_70%)]"
              />

              <div className="relative aspect-[4/3] w-full pt-4 sm:aspect-[5/4]">
                <Image
                  src="/images/hero-seller.png"
                  alt="Smiling Bechedaw community seller holding a packaged order and smartphone"
                  fill
                  priority
                  unoptimized
                  className="object-contain object-bottom"
                />
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3 border-t border-border bg-section-alt/90 px-4 py-3 text-xs backdrop-blur-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                  <CheckCircle2
                    className="size-4 text-success"
                    aria-hidden="true"
                  />
                  Verified Sellers &amp; Safe Delivery
                </span>
                <Link
                  href="/become-seller"
                  className="shrink-0 font-semibold text-primary hover:underline"
                >
                  Open Storefront →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
