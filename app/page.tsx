import { FeaturedCategories } from "@/components/home/featured-categories"
import { HeroSection } from "@/components/home/hero-section"
import { LatestListings } from "@/components/home/latest-listings"

export default function Page() {
  return (
    <main>
      <HeroSection />
      <FeaturedCategories />
      <LatestListings />
    </main>
  )
}
