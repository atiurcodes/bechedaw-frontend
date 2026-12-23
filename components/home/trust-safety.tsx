import {
  BadgeCheck,
  ClipboardCheck,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react"

import {
  TrustFeatureCard,
  type TrustFeatureCardProps,
} from "@/components/home/trust-feature-card"

const WHY_CHOOSE_FEATURES: readonly TrustFeatureCardProps[] = [
  {
    title: "Verified Sellers",
    description:
      "Sellers go through an admin approval process before they can publish items and manage storefront sales.",
    icon: BadgeCheck,
  },
  {
    title: "Moderated Listings",
    description:
      "Every listing is reviewed by an admin before publication to keep product details accurate and trustworthy.",
    icon: ClipboardCheck,
  },
  {
    title: "Secure Payments",
    description:
      "Online checkout uses server-verified Stripe payment processing rather than risky manual transfers.",
    icon: Lock,
  },
  {
    title: "Community Reviews",
    description:
      "Verified buyers can rate and review completed orders so the community can shop with real confidence.",
    icon: Star,
  },
  {
    title: "AI Shopping Assistant",
    description:
      "Bechedaw Assistant helps you find matching pre-owned listings faster using live marketplace data.",
    icon: Sparkles,
  },
] as const

export function TrustSafety() {
  return (
    <section
      aria-labelledby="trust-safety-heading"
      className="border-b border-border bg-background py-16 sm:py-22"
    >
      <div className="container-app space-y-12">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-semibold text-primary shadow-xs">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            <span>Why Choose Bechedaw.com?</span>
          </div>
          <h2
            id="trust-safety-heading"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            Built for safer community trade
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Bechedaw.com combines seller verification, listing moderation,
            protected payments, reviews, and AI discovery.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {WHY_CHOOSE_FEATURES.map((feature) => (
            <TrustFeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  )
}
