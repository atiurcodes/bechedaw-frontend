import type { ListingCondition } from "@/data/mock-listings"
import type { BackendCondition, ListingItem } from "@/types/marketplace"

export const CONDITION_LABELS: Record<BackendCondition, ListingCondition> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
}

export function formatPostedDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return "Recently"
  return date.toLocaleDateString("en-BD", {
    month: "short",
    day: "numeric",
  })
}

// Maps a backend listing into the shape ProductCard renders. Shared by the
// browse view and the category listings view so cards look identical
// everywhere.
export function mapToCardListing(item: ListingItem) {
  const categoryName =
    typeof item.categoryId === "object" && item.categoryId !== null
      ? item.categoryId.name
      : "Marketplace"

  return {
    id: item._id,
    title: item.title,
    price: item.price,
    location: item.location,
    condition: CONDITION_LABELS[item.condition] ?? "Used",
    postedAt: formatPostedDate(item.createdAt),
    category: categoryName,
    imageUrl: item.images[0] || "/images/listings/camera.svg",
    imageAlt: item.title,
  }
}
