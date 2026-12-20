import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  CheckCircle2,
  Laptop,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const TRUST_PILLARS = [
  {
    icon: BadgeCheck,
    label: "Admin-Verified Sellers",
  },
  {
    icon: Lock,
    label: "Protected Payments",
  },
  {
    icon: Sparkles,
    label: "AI Shopping Assistant",
  },
] as const

const SHOWCASE_ITEMS = [
  {
    title: "Sony Alpha a6400 Mirrorless",
    category: "Electronics",
    condition: "Like New",
    location: "Dhanmondi, Dhaka",
    price: "৳68,500",
    seller: "TechVault BD",
    icon: Camera,
  },
  {
    title: "MacBook Air M2 (16GB / 512GB)",
    category: "Laptops",
    condition: "Refurbished",
    location: "Banani, Dhaka",
    price: "৳94,000",
    seller: "Apex Pre-Owned",
    icon: Laptop,
  },
] as const

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-border bg-background"
    >
      {/* Subtle botanical tint behind hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_75%_55%_at_65%_0%,color-mix(in_srgb,var(--brand-accent)_10%,transparent),transparent)]"
      />

      <div className="container-app py-16 sm:py-22 lg:py-26">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Hierarchy & CTAs */}
          <div className="flex flex-col items-start gap-7 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm">
              <ShieldCheck
                className="size-4 text-primary"
                aria-hidden="true"
              />
              <span>Verified Community Marketplace</span>
            </div>

            <div className="space-y-4">
              <h1
                id="hero-heading"
                className="text-4xl font-bold tracking-[-0.025em] text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]"
              >
                Give pre-owned goods a{" "}
                <span className="text-primary">trusted second life.</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Buy and sell quality second-hand electronics, furniture, books,
                and everyday essentials—backed by verified sellers, moderated
                listings, and secure online payments.
              </p>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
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

            {/* Trust Pillars */}
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-6 text-sm">
              {TRUST_PILLARS.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.label} className="inline-flex items-center gap-2">
                    <span className="flex size-6 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                    </span>
                    <span className="font-medium text-foreground">
                      {item.label}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Right Column: Elevated Marketplace Showcase */}
          <div className="lg:col-span-6">
            <div className="card-surface relative p-5 shadow-md sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">
                    Moderated Marketplace
                  </p>
                  <h2 className="text-sm font-semibold text-foreground sm:text-base">
                    Reviewed before going live
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  Admin Approved
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {SHOWCASE_ITEMS.map((item) => {
                  const ItemIcon = item.icon
                  return (
                    <div
                      key={item.title}
                      className="flex flex-col justify-between rounded-[var(--radius-card)] border border-border bg-background p-4 transition-all duration-200 hover:border-primary/40 hover:shadow-sm"
                    >
                      <div>
                        <div className="mb-3.5 flex aspect-[16/10] items-center justify-center rounded-[var(--radius-button)] border border-border bg-card">
                          <ItemIcon
                            className="size-10 text-primary"
                            aria-hidden="true"
                          />
                        </div>

                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-muted-foreground">
                            {item.category}
                          </span>
                          <span className="rounded-md bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                            {item.condition}
                          </span>
                        </div>

                        <h3 className="line-clamp-1 text-sm font-semibold text-foreground">
                          {item.title}
                        </h3>
                      </div>

                      <div className="mt-4 space-y-2 border-t border-border pt-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-base font-bold text-primary">
                            {item.price}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                            <BadgeCheck
                              className="size-3.5 text-primary"
                              aria-hidden="true"
                            />
                            {item.seller}
                          </span>
                        </div>
                        <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="size-3 shrink-0" aria-hidden="true" />
                          {item.location}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-button)] border border-border bg-accent/60 px-4 py-3 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-accent-foreground">
                  <Lock className="size-3.5" aria-hidden="true" />
                  Protected Stripe Checkout
                </span>
                <span className="font-medium text-muted-foreground">
                  Buyer reviews unlocked on delivery
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
