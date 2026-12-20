import type { Metadata } from "next"

import { CategoriesView } from "@/components/categories/categories-view"

export const metadata: Metadata = {
  title: "Categories | Bechedaw.com",
  description:
    "Browse every product category on Bechedaw.com and explore approved pre-owned listings.",
}

export default function CategoriesPage() {
  return <CategoriesView />
}
