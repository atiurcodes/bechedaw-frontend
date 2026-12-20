import type { Metadata } from "next"

import { CategoryListingsView } from "@/components/categories/category-listings-view"

export const metadata: Metadata = {
  title: "Category Listings | Bechedaw.com",
  description:
    "Browse approved pre-owned listings filtered by category on Bechedaw.com.",
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <CategoryListingsView categoryId={id} />
}
