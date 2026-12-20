"use client"

import * as React from "react"
import {
  AlertCircle,
  Camera,
  CheckCircle2,
} from "lucide-react"

import { PageHeader } from "@/components/dashboard/page-header"
import { Button } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"
import { useSession } from "@/lib/auth-client"

interface ProfileUser {
  name?: string
  email?: string
  image?: string
  phone?: string
  address?: string
  role?: string
}

interface ProfileFormState {
  name: string
  image: string
  phone: string
  address: string
}

function ProfileForm({ user }: { user: ProfileUser }) {
  const { refetch } = useSession()

  const [form, setForm] = React.useState<ProfileFormState>(() => ({
    name: user.name || "",
    image: user.image || "",
    phone: user.phone || "",
    address: user.address || "",
  }))
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (form.name.trim().length < 2) {
      setError("Name must be at least 2 characters.")
      return
    }

    setSaving(true)
    setError(null)
    setSuccess(null)

    try {
      // Profile fields live in our own user collection — save them via
      // PATCH /api/users/me (spec endpoint) instead of Better Auth's
      // updateUser, which only handles its built-in fields.
      await apiFetch("/api/users/me", {
        method: "PATCH",
        body: {
          name: form.name.trim(),
          image: form.image.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
        },
        requireAuth: true,
      })

      setSuccess("Profile updated successfully!")
      await refetch()
    } catch (err: unknown) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to update profile. Please try again."
      )
    } finally {
      setSaving(false)
    }
  }

  function handleChange(key: keyof ProfileFormState, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setError(null)
    setSuccess(null)
  }

  return (
    <div className="card-surface p-6">
      <div className="flex items-center gap-4 border-b border-border pb-6">
        <div className="relative">
          <div className="flex size-16 items-center justify-center overflow-hidden rounded-full bg-primary text-xl font-bold text-primary-foreground">
            {form.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.image}
                alt=""
                className="size-full object-cover"
              />
            ) : (
              (form.name || user.name || "U").charAt(0).toUpperCase()
            )}
          </div>
          <div className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full border-2 border-card bg-muted">
            <Camera
              className="size-3 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        </div>
        <div className="space-y-0.5">
          <p className="text-lg font-semibold text-card-foreground">
            {user.name}
          </p>
          <p className="text-sm text-muted-foreground">
            {user.email}
          </p>
          <span className="inline-flex items-center rounded-[var(--radius-button)] bg-primary/10 px-2 py-0.5 text-xs font-semibold capitalize text-primary">
            {user.role || "user"}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {success && (
          <div className="flex items-center gap-2 rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success">
            <CheckCircle2
              className="size-4 shrink-0"
              aria-hidden="true"
            />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            <AlertCircle
              className="size-4 shrink-0"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="profile-name"
              className="text-sm font-semibold text-card-foreground"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-email"
              className="text-sm font-semibold text-card-foreground"
            >
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={user.email || ""}
              disabled
              className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-muted px-3 text-sm text-muted-foreground"
            />
            <p className="text-xs text-muted-foreground">
              Email cannot be changed.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-image"
              className="text-sm font-semibold text-card-foreground"
            >
              Profile Image URL
            </label>
            <input
              id="profile-image"
              type="url"
              value={form.image}
              onChange={(e) => handleChange("image", e.target.value)}
              placeholder="https://example.com/photo.jpg"
              className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-phone"
              className="text-sm font-semibold text-card-foreground"
            >
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              placeholder="+880 1XXX XXXXXX"
              className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor="profile-address"
              className="text-sm font-semibold text-card-foreground"
            >
              Address
            </label>
            <textarea
              id="profile-address"
              value={form.address}
              onChange={(e) => handleChange("address", e.target.value)}
              rows={2}
              placeholder="Your address"
              className="w-full rounded-[var(--radius-button)] border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-border pt-5">
          <Button
            type="submit"
            disabled={saving}
            className="min-w-32 font-semibold"
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default function ProfilePage() {
  const { data: session, isPending } = useSession()

  const user = session?.user as ProfileUser | undefined

  if (isPending || !user) {
    return (
      <div className="space-y-6">
        <PageHeader title="Profile Settings" />
        <div className="card-surface flex min-h-64 items-center justify-center p-6">
          <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile Settings"
        description="Manage your personal information."
      />
      <ProfileForm key={user.email} user={user} />
    </div>
  )
}
