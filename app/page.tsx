import { FeaturedCategories } from "@/components/home/featured-categories"
import { HeroSection } from "@/components/home/hero-section"
import { HowItWorks } from "@/components/home/how-it-works"
import { LatestListings } from "@/components/home/latest-listings"
import { TrustSafety } from "@/components/home/trust-safety"

export default function Page() {
  return (
    <main>
      <HeroSection />
      <FeaturedCategories />
      <LatestListings />
      <HowItWorks />
      <TrustSafety />
    </main>
  )
}
