import type { Metadata } from "next"

import { FeaturedCategories } from "@/components/home/featured-categories"
import { FeaturedListings } from "@/components/home/featured-listings"
import { HeroSection } from "@/components/home/hero-section"
import { HowItWorks } from "@/components/home/how-it-works"
import { SellerCTA } from "@/components/home/seller-cta"
import { Testimonials } from "@/components/home/testimonials"
import { TrustSafety } from "@/components/home/trust-safety"

export const metadata: Metadata = {
  title: "Bechedaw.com — Buy & Sell Pre-Owned Goods",
  description:
    "A trusted community marketplace for pre-owned goods: verified sellers, admin-moderated listings, and secure Stripe payments.",
}

export default function Page() {
  return (
    <main>
      <HeroSection />
      <FeaturedListings />
      <HowItWorks />
      <FeaturedCategories />
      <TrustSafety />
      <Testimonials />
      <SellerCTA />
    </main>
  )
}
