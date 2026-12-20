import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Lock,
  SearchCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserCheck,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "About Us | Bechedaw.com",
  description:
    "Learn about Bechedaw.com — a trusted community marketplace for pre-owned goods with verified sellers, moderated listings, and secure payments.",
}

const TRUST_PILLARS: readonly {
  icon: typeof BadgeCheck
  title: string
  description: string
}[] = [
  {
    icon: UserCheck,
    title: "Verified Sellers",
    description:
      "Every seller application is reviewed by our admin team before an account can start selling. Business details and identity documents are checked up front.",
  },
  {
    icon: SearchCheck,
    title: "Moderated Listings",
    description:
      "Each listing is approved by an admin before it appears publicly, so buyers browse a marketplace that stays clean, accurate, and trustworthy.",
  },
  {
    icon: Lock,
    title: "Secure Payments",
    description:
      "Checkout runs through Stripe. Payment status is tracked per order, and refunds are handled through the platform — never off-platform cash deals.",
  },
] as const

const WORKFLOW_STEPS: readonly {
  step: string
  title: string
  description: string
}[] = [
  {
    step: "01",
    title: "Create your account",
    description:
      "Sign up free as a buyer — or choose the seller role and submit an application for admin approval.",
  },
  {
    step: "02",
    title: "List or discover",
    description:
      "Sellers publish pre-owned items with photos, condition, and price. Buyers search, filter, and save listings to their wishlist.",
  },
  {
    step: "03",
    title: "Order & pay securely",
    description:
      "Buyers confirm shipping details and pay through Stripe checkout. Sellers track the order and ship once payment is confirmed.",
  },
  {
    step: "04",
    title: "Deliver, review, repeat",
    description:
      "After delivery, buyers confirm receipt and leave a review — building a reputation system that keeps the community accountable.",
  },
] as const

export default function AboutPage() {
  return (
    <main className="bg-background py-10 sm:py-14">
      <div className="container-app space-y-12">
        {/* Hero */}
        <section className="space-y-4 border-b border-border pb-8">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            About Us
          </p>
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            A trusted community marketplace for pre-owned goods
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
            Bechedaw.com connects buyers and sellers of second-hand
            electronics, furniture, fashion, books, and everyday essentials —
            with the trust layers a marketplace actually needs: verified
            sellers, moderated listings, and secure online payments.
          </p>
        </section>

        {/* Mission */}
        <section
          aria-labelledby="mission-heading"
          className="grid grid-cols-1 gap-6 lg:grid-cols-3"
        >
          <div className="space-y-3 lg:col-span-2">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Our Mission
            </p>
            <h2
              id="mission-heading"
              className="text-2xl font-bold tracking-tight text-foreground"
            >
              Make second-hand the first choice
            </h2>
            <div className="space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              <p>
                Good products deserve a second life. Every year, usable
                electronics, furniture, and clothing end up idle while someone
                else is looking for exactly those things at a fair price.
                Bechedaw.com exists to close that gap — locally, safely, and
                without the risk of dealing with strangers in the dark.
              </p>
              <p>
                We combine a familiar marketplace experience with moderation
                and identity checks, so trust is built into the platform
                instead of hoped for.
              </p>
            </div>
          </div>

          <div className="card-surface flex flex-col justify-between gap-5 p-6">
            <div className="flex size-12 items-center justify-center rounded-[var(--radius-button)] bg-primary text-primary-foreground">
              <Sparkles className="size-5" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-card-foreground">
                What we stand for
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <ShieldCheck
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  Safety over speed — every review, every time
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  Fair prices and honest condition labels
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  Payments that protect both sides of the deal
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Trust model */}
        <section
          aria-labelledby="trust-heading"
          className="space-y-6 rounded-[var(--radius-card)] border border-border bg-card p-6 sm:p-8"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Trust Model
            </p>
            <h2
              id="trust-heading"
              className="text-2xl font-bold tracking-tight text-foreground"
            >
              Three layers of protection
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {TRUST_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-[var(--radius-card)] border border-border bg-background p-5"
              >
                <span className="flex size-11 items-center justify-center rounded-[var(--radius-button)] border border-primary/15 bg-accent text-accent-foreground">
                  <pillar.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="workflow-heading" className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              How It Works
            </p>
            <h2
              id="workflow-heading"
              className="text-2xl font-bold tracking-tight text-foreground"
            >
              From listing to delivery in four steps
            </h2>
          </div>

          <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <li
                key={item.step}
                className="card-surface flex h-full flex-col gap-3 p-5"
              >
                <span className="text-sm font-bold tracking-tight text-primary">
                  {item.step}
                </span>
                <h3 className="text-base font-semibold text-card-foreground">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* CTA */}
        <section className="flex flex-col items-start justify-between gap-5 rounded-[var(--radius-card)] border border-primary/25 bg-primary/5 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Ready to start?
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground">
              Explore approved listings from verified sellers — or turn your
              unused things into income.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "default", size: "default" })
              )}
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              Explore Listings
            </Link>
            <Link
              href="/become-seller"
              className={cn(
                buttonVariants({ variant: "outline", size: "default" })
              )}
            >
              Become a Seller
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
