import {
  BadgeCheck,
  ClipboardCheck,
  LifeBuoy,
  Lock,
  ShieldCheck,
} from "lucide-react"

import {
  TrustFeatureCard,
  type TrustFeatureCardProps,
} from "@/components/home/trust-feature-card"

const TRUST_FEATURES: readonly TrustFeatureCardProps[] = [
  {
    title: "Admin Moderated Listings",
    description:
      "Listings are reviewed before publication to help keep descriptions accurate and prevent misleading posts.",
    icon: ClipboardCheck,
  },
  {
    title: "Verified Sellers",
    description:
      "Sellers go through an admin approval process before they can publish items and manage storefront sales.",
    icon: BadgeCheck,
  },
  {
    title: "Secure Payments",
    description:
      "Online checkout is built around server-verified payment processing rather than risky manual transfers.",
    icon: Lock,
  },
  {
    title: "Report & Support",
    description:
      "Community members can flag suspicious activity and reach out for order, account, or listing assistance.",
    icon: LifeBuoy,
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
            <span>Trust &amp; Safety</span>
          </div>
          <h2
            id="trust-safety-heading"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            Built for safer community trade
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Bechedaw.com is structured around clear moderation, seller
            accountability, and protected transactions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_FEATURES.map((feature) => (
            <TrustFeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  )
}
