"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, ArrowLeft, CheckCircle2, X } from "lucide-react"
import { toast } from "react-toastify"

import { ErrorState, TableSkeleton } from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface Category {
  _id: string
  name: string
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

export default function CreateListingPage() {
  const router = useRouter()

  const [categories, setCategories] = React.useState<Category[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [categoryId, setCategoryId] = React.useState("")
  const [condition, setCondition] = React.useState("used")
  const [price, setPrice] = React.useState("")
  const [location, setLocation] = React.useState("")
  const [imageInput, setImageInput] = React.useState("")
  const [images, setImages] = React.useState<string[]>([])

  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = React.useState<
    Record<string, string>
  >({})

  React.useEffect(() => {
    let cancelled = false

    apiFetch<Category[]>("/api/categories")
      .then((res) => {
        if (cancelled) return
        setCategories(res.data)
        setLoadError(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setLoadError(
          err instanceof Error
            ? err.message
            : "Failed to load categories."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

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

  function handleRemoveImage(url: string) {
    setImages((prev) => prev.filter((u) => u !== url))
  }

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (title.trim().length < 3) {
      errs.title = "Title must be at least 3 characters."
    }
    if (description.trim().length < 10) {
      errs.description = "Description must be at least 10 characters."
    }
    if (!categoryId) {
      errs.categoryId = "Please select a category."
    }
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
      await apiFetch("/api/listings", {
        method: "POST",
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
      toast.success("Listing created! It is pending admin approval.")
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
        err instanceof ApiError
          ? err.message
          : "Could not create listing."
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Create Listing" />
        <TableSkeleton rows={3} />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Create Listing" />
        <ErrorState
          message={loadError}
          onRetry={() => {
            setLoadError(null)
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
        title="Create Listing"
        description="New listings are saved as pending until an admin approves them."
      />

      <form onSubmit={handleSubmit} className="card-surface space-y-5 p-6">
        {error && (
          <div className="flex items-center gap-2 rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="listing-title" className={LABEL_CLASS}>
            Title *
          </label>
          <input
            id="listing-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Canon EOS 200D DSLR Camera"
            className={INPUT_CLASS}
          />
          {fieldErrors.title && (
            <p className="text-xs font-medium text-destructive">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="listing-description" className={LABEL_CLASS}>
            Description *
          </label>
          <textarea
            id="listing-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            placeholder="Describe condition, accessories, reason for selling..."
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
            <label htmlFor="listing-category" className={LABEL_CLASS}>
              Category *
            </label>
            <select
              id="listing-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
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
            <label htmlFor="listing-condition" className={LABEL_CLASS}>
              Condition *
            </label>
            <select
              id="listing-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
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
            <label htmlFor="listing-price" className={LABEL_CLASS}>
              Price (৳) *
            </label>
            <input
              id="listing-price"
              type="number"
              min="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 25000"
              className={INPUT_CLASS}
            />
            {fieldErrors.price && (
              <p className="text-xs font-medium text-destructive">
                {fieldErrors.price}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="listing-location" className={LABEL_CLASS}>
              Location *
            </label>
            <input
              id="listing-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Dhanmondi, Dhaka"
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
          <label htmlFor="listing-image-url" className={LABEL_CLASS}>
            Images *{" "}
            <span className="font-normal text-muted-foreground">
              ({images.length}/8)
            </span>
          </label>
          <div className="flex gap-2">
            <input
              id="listing-image-url"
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
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(url)}
                    aria-label="Remove image"
                    className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-card/90 text-destructive shadow-sm opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-[var(--radius-button)] border border-border bg-accent px-4 py-3 text-xs text-accent-foreground">
          <strong>Note:</strong> Your listing will be reviewed by an
          admin before it appears on the marketplace.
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
            disabled={submitting}
            className="min-w-40 gap-1.5 font-semibold"
          >
            {submitting ? (
              "Submitting..."
            ) : (
              <>
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Submit for Approval
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
