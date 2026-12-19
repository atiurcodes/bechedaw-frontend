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

export const MOCK_LATEST_LISTINGS: readonly ProductListing[] = [
  {
    id: "sony-a6400-mirrorless",
    title: "Sony Alpha a6400 Mirrorless Camera (16-50mm Kit)",
    price: 68500,
    location: "Dhanmondi, Dhaka",
    condition: "Used",
    postedAt: "2 hours ago",
    category: "Electronics",
    imageUrl: "/images/listings/camera.svg",
    imageAlt: "Sony Alpha a6400 Mirrorless Camera",
  },
  {
    id: "ergonomic-mesh-office-chair",
    title: "Ergonomic Mesh High-Back Study & Office Chair",
    price: 12500,
    location: "Uttara, Dhaka",
    condition: "Used",
    postedAt: "5 hours ago",
    category: "Furniture",
    imageUrl: "/images/listings/chair.svg",
    imageAlt: "Ergonomic Mesh Office Chair",
  },
  {
    id: "phoenix-hybrid-commuter-bike",
    title: "Phoenix Alloy 21-Speed Hybrid Commuter Bicycle",
    price: 19800,
    location: "Agrabad, Chattogram",
    condition: "New",
    postedAt: "Yesterday",
    category: "Vehicles",
    imageUrl: "/images/listings/bike.svg",
    imageAlt: "Hybrid Commuter Bicycle",
  },
  {
    id: "software-engineering-book-bundle",
    title: "Clean Code & System Design Interview Book Bundle (3 Books)",
    price: 2400,
    location: "Mirpur 10, Dhaka",
    condition: "New",
    postedAt: "2 days ago",
    category: "Books",
    imageUrl: "/images/listings/books.svg",
    imageAlt: "Software Engineering Book Bundle",
  },
  {
    id: "seiko-5-automatic-watch",
    title: "Seiko 5 Sports Automatic Wristwatch — Stainless Steel",
    price: 16200,
    location: "Zindabazar, Sylhet",
    condition: "Used",
    postedAt: "3 days ago",
    category: "Fashion",
    imageUrl: "/images/listings/watch.svg",
    imageAlt: "Seiko 5 Automatic Wristwatch",
  },
  {
    id: "samsung-frost-free-refrigerator",
    title: "Samsung 253L Digital Inverter Frost-Free Refrigerator",
    price: 34500,
    location: "Banani, Dhaka",
    condition: "Used",
    postedAt: "4 days ago",
    category: "Home Appliances",
    imageUrl: "/images/listings/appliance.svg",
    imageAlt: "Samsung Frost-Free Refrigerator",
  },
] as const
