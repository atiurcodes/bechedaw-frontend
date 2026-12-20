export type ListingCondition = "New" | "Like New" | "Used" | "Refurbished"

export interface ProductListing {
  id: string
  title: string
  price: number
  location: string
  condition: ListingCondition
  postedAt: string
  category: string
  imageUrl: string
  imageAlt: string
}
