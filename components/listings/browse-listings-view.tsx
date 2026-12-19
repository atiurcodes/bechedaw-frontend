"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react"

import { ProductCard } from "@/components/listings/product-card"
import { Button } from "@/components/ui/button"
import type { ListingCondition, ProductListing } from "@/data/mock-listings"
import { apiFetch, type ApiPaginationMeta } from "@/lib/api-client"
import type {
  BackendCondition,
  CategoryItem,
  ListingItem,
} from "@/types/marketplace"

const CONDITION_LABELS: Record<BackendCondition, ListingCondition> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
}

function formatPostedDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return "Recently"
  return date.toLocaleDateString("en-BD", {
    month: "short",
    day: "numeric",
  })
}

function mapToCardListing(item: ListingItem): ProductListing {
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

interface FetchState {
  requestKey: string
  listings: ListingItem[]
  meta: ApiPaginationMeta
  errorMessage: string | null
}

function BrowseListingsInner({ paramsKey }: { paramsKey: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentSearch = searchParams.get("search") ?? ""
  const currentCategory = searchParams.get("category") ?? ""
  const currentMinPrice = searchParams.get("minPrice") ?? ""
  const currentMaxPrice = searchParams.get("maxPrice") ?? ""
  const currentCondition = searchParams.get("condition") ?? ""
  const currentLocation = searchParams.get("location") ?? ""
  const currentSort = searchParams.get("sort") ?? "newest"
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1)

  const [searchInput, setSearchInput] = React.useState(currentSearch)
  const [categoryInput, setCategoryInput] = React.useState(currentCategory)
  const [minPriceInput, setMinPriceInput] = React.useState(currentMinPrice)
  const [maxPriceInput, setMaxPriceInput] = React.useState(currentMaxPrice)
  const [conditionInput, setConditionInput] = React.useState(currentCondition)
  const [locationInput, setLocationInput] = React.useState(currentLocation)
  const [sortInput, setSortInput] = React.useState(currentSort)
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false)

  const [categories, setCategories] = React.useState<CategoryItem[]>([])
  const [reloadCount, setReloadCount] = React.useState(0)

  const activeRequestKey = `${paramsKey}|${reloadCount}`

  const [fetchState, setFetchState] = React.useState<FetchState>({
    requestKey: "",
    listings: [],
    meta: { page: 1, limit: 9, total: 0, totalPages: 1 },
    errorMessage: null,
  })

  const isLoading = fetchState.requestKey !== activeRequestKey

  React.useEffect(() => {
    let cancelled = false
    apiFetch<CategoryItem[]>("/api/categories")
      .then((res) => {
        if (!cancelled) setCategories(res.data)
      })
      .catch(() => {
        // Categories filter remains optional if API is unavailable
      })
    return () => {
      cancelled = true
    }
  }, [])

  React.useEffect(() => {
    let cancelled = false

    const query = new URLSearchParams()
    if (currentSearch) query.set("search", currentSearch)
    if (currentCategory) query.set("category", currentCategory)
    if (currentMinPrice) query.set("minPrice", currentMinPrice)
    if (currentMaxPrice) query.set("maxPrice", currentMaxPrice)
    if (currentCondition) query.set("condition", currentCondition)
    if (currentLocation) query.set("location", currentLocation)
    if (currentSort) query.set("sort", currentSort)
    query.set("page", String(currentPage))
    query.set("limit", "9")

    apiFetch<ListingItem[]>(`/api/listings?${query.toString()}`)
      .then((res) => {
        if (cancelled) return
        setFetchState({
          requestKey: activeRequestKey,
          listings: res.data,
          meta: res.meta ?? {
            page: currentPage,
            limit: 9,
            total: res.data.length,
            totalPages: 1,
          },
          errorMessage: null,
        })
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to load marketplace listings."
        setFetchState({
          requestKey: activeRequestKey,
          listings: [],
          meta: { page: 1, limit: 9, total: 0, totalPages: 1 },
          errorMessage: msg,
        })
      })

    return () => {
      cancelled = true
    }
  }, [
    activeRequestKey,
    currentSearch,
    currentCategory,
    currentMinPrice,
    currentMaxPrice,
    currentCondition,
    currentLocation,
    currentSort,
    currentPage,
  ])

  function applyFilters(overrides?: { page?: number; sort?: string }) {
    const params = new URLSearchParams()
    if (searchInput.trim()) params.set("search", searchInput.trim())
    if (categoryInput) params.set("category", categoryInput)
    if (minPriceInput.trim()) params.set("minPrice", minPriceInput.trim())
    if (maxPriceInput.trim()) params.set("maxPrice", maxPriceInput.trim())
    if (conditionInput) params.set("condition", conditionInput)
    if (locationInput.trim()) params.set("location", locationInput.trim())

    const nextSort = overrides?.sort ?? sortInput
    if (nextSort && nextSort !== "newest") params.set("sort", nextSort)

    const nextPage = overrides?.page ?? 1
    if (nextPage > 1) params.set("page", String(nextPage))

    const qs = params.toString()
    router.push(qs ? `/listings?${qs}` : "/listings")
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMobileFiltersOpen(false)
    applyFilters({ page: 1 })
  }

  function handleClearAll() {
    setSearchInput("")
    setCategoryInput("")
    setMinPriceInput("")
    setMaxPriceInput("")
    setConditionInput("")
    setLocationInput("")
    setSortInput("newest")
    setMobileFiltersOpen(false)
    router.push("/listings")
  }

  const { listings, meta, errorMessage } = fetchState

  return (
    <main className="bg-background py-10 sm:py-14">
      <div className="container-app space-y-8">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Marketplace
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Browse Listings
            </h1>
            <p className="text-sm text-muted-foreground">
              Search, filter, and sort verified pre-owned listings across the
              community.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="lg:hidden"
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              <span>{mobileFiltersOpen ? "Hide Filters" : "Filters"}</span>
            </Button>

            <div className="flex items-center gap-2">
              <label htmlFor="listings-sort" className="sr-only">
                Sort listings
              </label>
              <select
                id="listings-sort"
                value={sortInput}
                onChange={(e) => {
                  const val = e.target.value
                  setSortInput(val)
                  applyFilters({ page: 1, sort: val })
                }}
                className="h-9 rounded-[var(--radius-button)] border border-border bg-card px-3 text-sm text-foreground focus:border-ring focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Filter Sidebar */}
          <aside
            className={`${
              mobileFiltersOpen ? "block" : "hidden"
            } lg:col-span-3 lg:block`}
          >
            <form
              onSubmit={handleFormSubmit}
              className="card-surface space-y-5 p-5"
            >
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-sm font-semibold text-card-foreground">
                  Filter Results
                </h2>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <RotateCcw className="size-3" aria-hidden="true" />
                  Reset
                </button>
              </div>

              {/* Search */}
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-search"
                  className="block text-xs font-semibold text-foreground"
                >
                  Keyword
                </label>
                <div className="relative flex items-center">
                  <Search
                    className="pointer-events-none absolute left-3 size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="filter-search"
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Title or description..."
                    className="h-9 w-full rounded-[var(--radius-button)] border border-border bg-background pr-3 pl-8 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
                  />
                </div>
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-category"
                  className="block text-xs font-semibold text-foreground"
                >
                  Category
                </label>
                <select
                  id="filter-category"
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value)}
                  className="h-9 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-foreground">
                  Price Range (৳)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    placeholder="Min"
                    aria-label="Minimum price"
                    className="h-9 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    placeholder="Max"
                    aria-label="Maximum price"
                    className="h-9 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
                  />
                </div>
              </div>

              {/* Condition */}
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-condition"
                  className="block text-xs font-semibold text-foreground"
                >
                  Condition
                </label>
                <select
                  id="filter-condition"
                  value={conditionInput}
                  onChange={(e) => setConditionInput(e.target.value)}
                  className="h-9 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                >
                  <option value="">Any Condition</option>
                  <option value="new">New</option>
                  <option value="like-new">Like New</option>
                  <option value="used">Used</option>
                  <option value="refurbished">Refurbished</option>
                </select>
              </div>

              {/* Location */}
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-location"
                  className="block text-xs font-semibold text-foreground"
                >
                  Location
                </label>
                <input
                  id="filter-location"
                  type="text"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="e.g. Dhaka, Chattogram"
                  className="h-9 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
                />
              </div>

              <Button type="submit" className="w-full font-semibold">
                Apply Filters
              </Button>
            </form>
          </aside>

          {/* Listings Grid & Pagination */}
          <div className="space-y-6 lg:col-span-9">
            {!isLoading && !errorMessage && (
              <p className="text-sm text-muted-foreground">
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {listings.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-foreground">
                  {meta.total}
                </span>{" "}
                approved listings
              </p>
            )}

            {isLoading ? (
              <div
                aria-label="Loading listings"
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
              >
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="card-surface overflow-hidden p-4"
                  >
                    <div className="aspect-[4/3] w-full animate-pulse rounded-[var(--radius-button)] bg-muted" />
                    <div className="mt-4 space-y-2.5">
                      <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                      <div className="h-5 w-1/3 animate-pulse rounded bg-muted" />
                      <div className="h-9 w-full animate-pulse rounded-[var(--radius-button)] bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : errorMessage ? (
              <div className="card-surface flex flex-col items-center justify-center p-10 text-center">
                <AlertCircle
                  className="mb-3 size-9 text-destructive"
                  aria-hidden="true"
                />
                <h2 className="text-lg font-semibold text-card-foreground">
                  Unable to load listings
                </h2>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  {errorMessage}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-5"
                  onClick={() => setReloadCount((c) => c + 1)}
                >
                  Try Again
                </Button>
              </div>
            ) : listings.length === 0 ? (
              <div className="card-surface flex flex-col items-center justify-center p-10 text-center">
                <PackageOpen
                  className="mb-3 size-10 text-primary"
                  aria-hidden="true"
                />
                <h2 className="text-lg font-semibold text-card-foreground">
                  No listings found
                </h2>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  No approved listings match your current search or filter
                  criteria. Try adjusting or resetting your filters.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-5"
                  onClick={handleClearAll}
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {listings.map((item) => (
                    <ProductCard
                      key={item._id}
                      listing={mapToCardListing(item)}
                    />
                  ))}
                </div>

                {/* Backend Pagination */}
                <nav
                  aria-label="Listings pagination"
                  className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
                >
                  <p className="text-xs text-muted-foreground">
                    Page {meta.page} of {meta.totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={meta.page <= 1}
                      onClick={() => applyFilters({ page: meta.page - 1 })}
                    >
                      <ChevronLeft className="size-4" aria-hidden="true" />
                      <span>Previous</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={meta.page >= meta.totalPages}
                      onClick={() => applyFilters({ page: meta.page + 1 })}
                    >
                      <span>Next</span>
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </nav>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

export function BrowseListingsView() {
  const searchParams = useSearchParams()
  const paramsKey = searchParams.toString()

  return <BrowseListingsInner key={paramsKey} paramsKey={paramsKey} />
}
