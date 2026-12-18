import Link from "next/link"
import {
  Armchair,
  ArrowRight,
  BookOpen,
  Car,
  Shirt,
  Smartphone,
  Tv,
} from "lucide-react"

import {
  CategoryCard,
  type CategoryCardProps,
} from "@/components/home/category-card"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const FEATURED_CATEGORIES: readonly CategoryCardProps[] = [
  {
    title: "Electronics",
    description:
      "Verified smartphones, laptops, cameras, and everyday tech accessories.",
    href: "/categories/electronics",
    icon: Smartphone,
  },
  {
    title: "Furniture",
    description:
      "Quality sofas, study desks, ergonomic chairs, and solid wood pieces.",
    href: "/categories/furniture",
    icon: Armchair,
  },
  {
    title: "Vehicles",
    description:
      "Pre-owned cars, motorbikes, bicycles, and trusted commuter gear.",
    href: "/categories/vehicles",
    icon: Car,
  },
  {
    title: "Books",
    description:
      "Academic textbooks, fiction, exam prep guides, and rare editions.",
    href: "/categories/books",
    icon: BookOpen,
  },
  {
    title: "Fashion",
    description:
      "Gently worn apparel, watches, bags, and footwear in great condition.",
    href: "/categories/fashion",
    icon: Shirt,
  },
  {
    title: "Home Appliances",
    description:
      "Televisions, kitchen appliances, cooling units, and household essentials.",
    href: "/categories/home-appliances",
    icon: Tv,
  },
] as const

export function FeaturedCategories() {
  return (
    <section
      aria-labelledby="featured-categories-heading"
      className="border-b border-border bg-card py-16 sm:py-22"
    >
      <div className="container-app space-y-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Popular Categories
            </p>
            <h2
              id="featured-categories-heading"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Explore by category
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Browse moderated pre-owned listings organized across the
              community&apos;s most active categories.
            </p>
          </div>

          <Link
            href="/categories"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "shrink-0"
            )}
          >
            All Categories
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_CATEGORIES.map((category) => (
            <CategoryCard key={category.title} {...category} />
          ))}
        </div>
      </div>
    </section>
  )
}
