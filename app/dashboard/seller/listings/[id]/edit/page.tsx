"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { AlertCircle, ArrowLeft, Save, X } from "lucide-react"
import { toast } from "react-toastify"

import {
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface Category {
  _id: string
  name: string
}

interface ListingDetail {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string | { _id: string; name: string }
  condition: string
  location: string
  status: string
}

const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
] as const

const INPUT_CLASS =
  "h-10 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
const TEXTAREA_CLASS =
  "w-full rounded-[var(--radius-button)] border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
const LABEL_CLASS = "text-sm font-semibold text-card-foreground"

function EditForm({
  listing,
  categories,
}: {
  listing: ListingDetail
  categories: Category[]
}) {
  const router = useRouter()
  const params = useParams<{ id: string }>()

  const initialCategoryId =
    typeof listing.categoryId === "string"
      ? listing.categoryId
      : listing.categoryId?._id || ""

  const [title, setTitle] = React.useState(listing.title)
  const [description, setDescription] = React.useState(listing.description)
  const [categoryId, setCategoryId] = React.useState(initialCategoryId)
  const [condition, setCondition] = React.useState(listing.condition)
  const [price, setPrice] = React.useState(String(listing.price))
  const [location, setLocation] = React.useState(listing.location)
  const [imageInput, setImageInput] = React.useState("")
  const [images, setImages] = React.useState<string[]>(listing.images)

  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = React.useState<
    Record<string, string>
  >({})

  const isSold = listing.status === "sold"

  function handleAddImage() {
    const url = imageInput.trim()
    if (!url) return
    if (images.length >= 8) {
      setError("Maximum 8 images allowed.")
      return
    }
    if (!/^https?:\/\//.test(url)) {
      setError("Image must be a valid URL starting with http(s)://")
      return
    }
    setImages((prev) => [...prev, url])
    setImageInput("")
    setError(null)
  }

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (title.trim().length < 3) {
      errs.title = "Title must be at least 3 characters."
    }
    if (description.trim().length < 10) {
      errs.description = "Description must be at least 10 characters."
    }
    if (!categoryId) errs.categoryId = "Please select a category."
    const priceNum = Number(price)
    if (!price || Number.isNaN(priceNum) || priceNum <= 0) {
      errs.price = "Price must be greater than 0."
    }
    if (location.trim().length < 2) {
      errs.location = "Location is required."
    }
    if (images.length === 0) {
      errs.images = "At least one image is required."
    }
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      await apiFetch(`/api/listings/${params.id}`, {
        method: "PATCH",
        body: {
          title: title.trim(),
          description: description.trim(),
          images,
          price: Number(price),
          categoryId,
          condition,
          location: location.trim(),
        },
        requireAuth: true,
      })
      toast.success("Listing updated.")
      router.push("/dashboard/seller/listings")
    } catch (err: unknown) {
      if (err instanceof ApiError && err.errors?.length) {
        const errs: Record<string, string> = {}
        for (const fe of err.errors) {
          if (fe.path) errs[fe.path] = fe.message
        }
        setFieldErrors(errs)
      }
      toast.error(
        err instanceof ApiError ? err.message : "Could not update listing."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card-surface space-y-5 p-6">
      {isSold && (
        <p className="rounded-[var(--radius-button)] border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm font-medium text-blue-500">
          This listing is marked as sold and can no longer be edited.
        </p>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="edit-title" className={LABEL_CLASS}>
          Title *
        </label>
        <input
          id="edit-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isSold}
          className={INPUT_CLASS}
        />
        {fieldErrors.title && (
          <p className="text-xs font-medium text-destructive">
            {fieldErrors.title}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="edit-description" className={LABEL_CLASS}>
          Description *
        </label>
        <textarea
          id="edit-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          disabled={isSold}
          className={TEXTAREA_CLASS}
        />
        {fieldErrors.description && (
          <p className="text-xs font-medium text-destructive">
            {fieldErrors.description}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="edit-category" className={LABEL_CLASS}>
            Category *
          </label>
          <select
            id="edit-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={isSold}
            className={cn(INPUT_CLASS, "cursor-pointer")}
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          {fieldErrors.categoryId && (
            <p className="text-xs font-medium text-destructive">
              {fieldErrors.categoryId}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-condition" className={LABEL_CLASS}>
            Condition *
          </label>
          <select
            id="edit-condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            disabled={isSold}
            className={cn(INPUT_CLASS, "cursor-pointer")}
          >
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-price" className={LABEL_CLASS}>
            Price (৳) *
          </label>
          <input
            id="edit-price"
            type="number"
            min="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            disabled={isSold}
            className={INPUT_CLASS}
          />
          {fieldErrors.price && (
            <p className="text-xs font-medium text-destructive">
              {fieldErrors.price}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-location" className={LABEL_CLASS}>
            Location *
          </label>
          <input
            id="edit-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            disabled={isSold}
            className={INPUT_CLASS}
          />
          {fieldErrors.location && (
            <p className="text-xs font-medium text-destructive">
              {fieldErrors.location}
            </p>
          )}
        </div>
      </div>

      {/* Images */}
      <div className="space-y-2">
        <label htmlFor="edit-image-url" className={LABEL_CLASS}>
          Images *{" "}
          <span className="font-normal text-muted-foreground">
            ({images.length}/8)
          </span>
        </label>

        {!isSold && (
          <div className="flex gap-2">
            <input
              id="edit-image-url"
              type="url"
              value={imageInput}
              onChange={(e) => setImageInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleAddImage()
                }
              }}
              placeholder="https://example.com/photo.jpg"
              className={INPUT_CLASS}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleAddImage}
              disabled={images.length >= 8}
            >
              Add
            </Button>
          </div>
        )}

        {fieldErrors.images && (
          <p className="text-xs font-medium text-destructive">
            {fieldErrors.images}
          </p>
        )}

        {images.length > 0 && (
          <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((url) => (
              <li
                key={url}
                className="group relative aspect-square overflow-hidden rounded-[var(--radius-button)] border border-border bg-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt="Listing preview"
                  className="size-full object-cover"
                />
                {!isSold && (
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => prev.filter((u) => u !== url))
                    }
                    aria-label="Remove image"
                    className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-card/90 text-destructive shadow-sm opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex justify-end gap-3 border-t border-border pt-5">
        <button
          type="button"
          onClick={() => router.push("/dashboard/seller/listings")}
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Cancel
        </button>
        <Button
          type="submit"
          disabled={submitting || isSold}
          className="min-w-36 gap-1.5 font-semibold"
        >
          <Save className="size-4" aria-hidden="true" />
          {submitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  )
}

export default function EditListingPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()

  const [listing, setListing] = React.useState<ListingDetail | null>(null)
  const [categories, setCategories] = React.useState<Category[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false

    Promise.allSettled([
      apiFetch<ListingDetail>(`/api/listings/${params.id}`),
      apiFetch<Category[]>("/api/categories"),
    ])
      .then(([listingResult, categoryResult]) => {
        if (cancelled) return

        if (listingResult.status === "fulfilled") {
          setListing(listingResult.value.data)
          setErrorMessage(null)
        } else {
          setErrorMessage(
            listingResult.reason instanceof Error
              ? listingResult.reason.message
              : "Failed to load listing."
          )
        }

        if (categoryResult.status === "fulfilled") {
          setCategories(categoryResult.value.data)
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [params.id, reloadKey])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Edit Listing" />
        <TableSkeleton rows={4} />
      </div>
    )
  }

  if (errorMessage || !listing) {
    return (
      <div className="space-y-6">
        <PageHeader title="Edit Listing" />
        <ErrorState
          message={errorMessage || "Listing not found."}
          onRetry={() => {
            setErrorMessage(null)
            setIsLoading(true)
            setReloadKey((k) => k + 1)
          }}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => router.push("/dashboard/seller/listings")}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back to My Listings</span>
        </button>
      </div>

      <PageHeader
        title="Edit Listing"
        description="Changes may require re-approval by an admin."
      />

      {/* key forces the form to re-init when listing data arrives */}
      <EditForm
        key={listing._id}
        listing={listing}
        categories={categories}
      />
    </div>
  )
}
