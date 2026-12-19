import type { Metadata } from "next"
import { Suspense } from "react"

import { BrowseListingsView } from "@/components/listings/browse-listings-view"

export const metadata: Metadata = {
  title: "Browse Listings | Bechedaw.com",
  description:
    "Search, filter, and sort verified pre-owned listings on Bechedaw.com.",
}

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <main className="bg-background py-10 sm:py-14">
          <div className="container-app">
            <div className="h-10 w-64 animate-pulse rounded bg-muted" />
          </div>
        </main>
      }
    >
      <BrowseListingsView />
    </Suspense>
  )
}
