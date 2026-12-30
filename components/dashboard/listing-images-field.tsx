"use client"

import * as React from "react"
import { AlertCircle, Loader2, Upload, X } from "lucide-react"
import { toast } from "react-toastify"

import { Button, buttonVariants } from "@/components/ui/button"
import { uploadImageToCloudinary } from "@/lib/cloudinary"
import { cn } from "@/lib/utils"

interface ListingImagesFieldProps {
  images: string[]
  onChange: (nextImages: string[]) => void
  onError?: (message: string | null) => void
  fieldError?: string
  disabled?: boolean
  maxImages?: number
}

const INPUT_CLASS =
  "h-10 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"

export function ListingImagesField({
  images,
  onChange,
  onError,
  fieldError,
  disabled = false,
  maxImages = 8,
}: ListingImagesFieldProps) {
  const [imageInput, setImageInput] = React.useState("")
  const [isUploading, setIsUploading] = React.useState(false)
  const [localError, setLocalError] = React.useState<string | null>(null)
  const fileInputId = React.useId()

  function reportError(message: string | null) {
    setLocalError(message)
    onError?.(message)
    if (message) {
      toast.error(message)
    }
  }

  function handleAddUrl() {
    const url = imageInput.trim()
    if (!url) {
      reportError("Please paste an image URL first.")
      return
    }
    if (images.length >= maxImages) {
      reportError(`Maximum ${maxImages} images allowed.`)
      return
    }
    if (!/^https?:\/\//i.test(url)) {
      reportError("Image must be a valid URL starting with http:// or https://")
      return
    }
    if (images.includes(url)) {
      reportError("This image is already added.")
      return
    }
    onChange([...images, url])
    setImageInput("")
    reportError(null)
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ""
    if (files.length === 0) return

    const remaining = maxImages - images.length
    if (remaining <= 0) {
      reportError(`Maximum ${maxImages} images allowed.`)
      return
    }

    const filesToUpload = files.slice(0, remaining)
    if (files.length > remaining) {
      reportError(
        `Only ${remaining} more image${remaining === 1 ? "" : "s"} can be added (max ${maxImages}).`
      )
    } else {
      setLocalError(null)
      onError?.(null)
    }

    setIsUploading(true)
    try {
      const uploadedUrls: string[] = []
      for (const file of filesToUpload) {
        const url = await uploadImageToCloudinary(file, "bechedaw/listings")
        uploadedUrls.push(url)
      }
      onChange([...images, ...uploadedUrls])
      toast.success(
        `${uploadedUrls.length} image${uploadedUrls.length === 1 ? "" : "s"} uploaded.`
      )
    } catch (err: unknown) {
      reportError(
        err instanceof Error ? err.message : "Failed to upload image."
      )
    } finally {
      setIsUploading(false)
    }
  }

  function handleRemoveImage(url: string) {
    onChange(images.filter((u) => u !== url))
  }

  const limitReached = images.length >= maxImages
  const visibleError = localError || fieldError

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="listing-image-url"
          className="text-sm font-semibold text-card-foreground"
        >
          Images *{" "}
          <span className="font-normal text-muted-foreground">
            ({images.length}/{maxImages})
          </span>
        </label>

        {!disabled && (
          <div>
            <input
              id={fileInputId}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              disabled={isUploading || limitReached}
              onChange={handleFileSelect}
              className="sr-only"
              aria-label="Upload listing images"
            />
            <label
              htmlFor={fileInputId}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-1.5",
                isUploading || limitReached
                  ? "pointer-events-none opacity-50"
                  : "cursor-pointer"
              )}
            >
              {isUploading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="size-3.5" aria-hidden="true" />
                  <span>Upload Images</span>
                </>
              )}
            </label>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <input
          id="listing-image-url"
          type="url"
          value={imageInput}
          disabled={disabled || isUploading}
          onChange={(e) => {
            setImageInput(e.target.value)
            if (localError) setLocalError(null)
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              handleAddUrl()
            }
          }}
          placeholder="Or paste image URL (https://example.com/photo.jpg)"
          className={INPUT_CLASS}
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleAddUrl}
          disabled={disabled || isUploading || limitReached}
        >
          Add URL
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        Upload JPG, PNG, WebP, or GIF files (max 5 MB each) or paste an image URL.
      </p>

      {visibleError && (
        <div className="flex items-center gap-1.5 text-xs font-medium text-destructive">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{visibleError}</span>
        </div>
      )}

      {images.length > 0 && (
        <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((url, index) => (
            <li
              key={`${url}-${index}`}
              className="group relative aspect-square overflow-hidden rounded-[var(--radius-button)] border border-border bg-muted"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Listing preview ${index + 1}`}
                className="size-full object-cover"
              />
              {!disabled && (
                <button
                  type="button"
                  onClick={() => handleRemoveImage(url)}
                  aria-label="Remove image"
                  className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-card/90 text-destructive shadow-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
