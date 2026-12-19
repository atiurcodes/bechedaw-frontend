export type BackendCondition = "new" | "like-new" | "used" | "refurbished"

export interface CategoryItem {
  _id: string
  name: string
  description: string
  image: string
  isActive: boolean
}

export interface ListingCategoryRef {
  _id: string
  name: string
  image?: string
}

export interface ListingItem {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: ListingCategoryRef | string
  condition: BackendCondition
  location: string
  sellerId: string
  status: "pending" | "approved" | "rejected" | "sold" | "active"
  isFeatured: boolean
  views: number
  createdAt: string
}
