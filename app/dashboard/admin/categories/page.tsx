"use client"

import * as React from "react"
import { Pencil, Plus, Trash2, X } from "lucide-react"

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { Button } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"

interface Category {
  _id: string
  name: string
  description?: string
  image?: string
  isActive?: boolean
  listingCount?: number
}

type PendingDelete = Category | null

const INPUT_CLASS =
  "h-10 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
const TEXTAREA_CLASS =
  "w-full rounded-[var(--radius-button)] border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
const LABEL_CLASS = "text-sm font-semibold text-card-foreground"

interface CategoryFormProps {
  initial?: Category | null
  onSaved: (message: string) => void
  onCancel: () => void
}

function CategoryForm({ initial, onSaved, onCancel }: CategoryFormProps) {
  const [name, setName] = React.useState(initial?.name || "")
  const [description, setDescription] = React.useState(
    initial?.description || ""
  )
  const [image, setImage] = React.useState(initial?.image || "")
  const [isActive, setIsActive] = React.useState(
    initial ? (initial.isActive ?? true) : true
  )
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.")
      return
    }

    setSaving(true)
    try {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        description: description.trim(),
        isActive,
      }
      if (image.trim()) payload.image = image.trim()

      if (initial) {
        await apiFetch(`/api/categories/${initial._id}`, {
          method: "PATCH",
          body: payload,
          requireAuth: true,
        })
        onSaved(`Category "${name.trim()}" updated.`)
      } else {
        await apiFetch("/api/categories", {
          method: "POST",
          body: payload,
          requireAuth: true,
        })
        onSaved(`Category "${name.trim()}" created.`)
      }
    } catch (err: unknown) {
      setError(
        err instanceof ApiError ? err.message : "Could not save category."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card-surface space-y-4 p-5">
      <h2 className="text-sm font-semibold text-card-foreground">
        {initial ? "Edit Category" : "New Category"}
      </h2>

      {error && (
        <p className="rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="cat-name" className={LABEL_CLASS}>
            Name *
          </label>
          <input
            id="cat-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Electronics"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="cat-image" className={LABEL_CLASS}>
            Image URL
          </label>
          <input
            id="cat-image"
            type="url"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://example.com/cat.png"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="cat-description" className={LABEL_CLASS}>
            Description
          </label>
          <textarea
            id="cat-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Short description of this category"
            className={TEXTAREA_CLASS}
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="size-4 cursor-pointer accent-[var(--color-primary,theme(colors.primary))]"
        />
        Active (visible to sellers when creating listings)
      </label>

      <div className="flex justify-end gap-3 border-t border-border pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving} className="min-w-28">
          {saving ? "Saving..." : initial ? "Save" : "Create"}
        </Button>
      </div>
    </form>
  )
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = React.useState<Category[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )
  const [reloadKey, setReloadKey] = React.useState(0)

  const [showForm, setShowForm] = React.useState(false)
  const [editing, setEditing] = React.useState<Category | null>(null)
  const [pendingDelete, setPendingDelete] = React.useState<PendingDelete>(
    null
  )
  const [deleting, setDeleting] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<Category[]>("/api/categories?includeInactive=true")
      .then((res) => {
        if (cancelled) return
        setCategories(res.data)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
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

  function handleRetry() {
    setIsLoading(true)
    setErrorMessage(null)
    setReloadKey((k) => k + 1)
  }

  function handleSaved(message: string) {
    setNotice(message)
    setShowForm(false)
    setEditing(null)
    setReloadKey((k) => k + 1)
  }

  async function handleDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    setNotice(null)
    try {
      await apiFetch(`/api/categories/${pendingDelete._id}`, {
        method: "DELETE",
        requireAuth: true,
      })
      setNotice(`Category "${pendingDelete.name}" deleted.`)
      setPendingDelete(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : "Could not delete category."
      )
      setPendingDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Categories" />
        <TableSkeleton rows={5} />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Categories" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Categories"
        description="Categories with attached listings cannot be deleted."
        action={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditing(null)
              setShowForm(true)
            }}
            className="gap-1.5"
          >
            <Plus className="size-4" aria-hidden="true" />
            New Category
          </Button>
        }
      />

      {notice && (
        <p
          role="status"
          className="rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success"
        >
          {notice}
        </p>
      )}

      {(showForm || editing) && (
        <CategoryForm
          key={editing?._id || "new"}
          initial={editing}
          onSaved={handleSaved}
          onCancel={() => {
            setShowForm(false)
            setEditing(null)
          }}
        />
      )}

      {categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Create your first category to organize listings."
          actionLabel="New Category"
          onAction={() => {
            setEditing(null)
            setShowForm(true)
          }}
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Category
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Description
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((cat) => (
                <tr
                  key={cat._id}
                  className="transition-colors hover:bg-accent/40"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-button)] bg-muted">
                        {cat.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={cat.image}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : (
                          <span className="text-xs font-bold text-muted-foreground">
                            {cat.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <span className="font-medium text-foreground">
                        {cat.name}
                      </span>
                    </div>
                  </td>
                  <td className="max-w-[280px] px-4 py-3">
                    <p className="truncate text-muted-foreground">
                      {cat.description || "—"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        cat.isActive !== false
                          ? "inline-flex items-center rounded-[var(--radius-button)] bg-success/10 px-2 py-0.5 text-xs font-semibold text-success"
                          : "inline-flex items-center rounded-[var(--radius-button)] bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground"
                      }
                    >
                      {cat.isActive !== false ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowForm(false)
                          setEditing(cat)
                        }}
                        aria-label={`Edit ${cat.name}`}
                        className="flex size-8 items-center justify-center rounded-[var(--radius-button)] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(cat)}
                        aria-label={`Delete ${cat.name}`}
                        className="flex size-8 items-center justify-center rounded-[var(--radius-button)] text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete category?"
        message={`"${pendingDelete?.name ?? ""}" will be removed. Categories with attached listings cannot be deleted.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />

      {/* Close button floating when form open */}
      {showForm && !editing && (
        <button
          type="button"
          onClick={() => setShowForm(false)}
          aria-label="Close form"
          className="fixed right-4 bottom-4 z-40 flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
