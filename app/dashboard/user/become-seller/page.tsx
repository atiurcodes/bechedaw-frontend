"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react"

import { PageHeader } from "@/components/dashboard/page-header"
import { Button } from "@/components/ui/button"
import { apiFetch, ApiError } from "@/lib/api-client"
import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

interface Application {
  _id: string
  businessName: string
  businessDescription: string
  status: string
  reviewedAt?: string | null
  createdAt: string
}

const STATUS_CONFIG: Record<
  string,
  { label: string; icon: React.ReactNode; className: string }
> = {
  pending: {
    label: "Application Pending",
    icon: <Clock className="size-5" />,
    className: "border-warning/30 bg-warning/10 text-warning",
  },
  approved: {
    label: "Application Approved",
    icon: <CheckCircle2 className="size-5" />,
    className: "border-success/30 bg-success/10 text-success",
  },
  rejected: {
    label: "Application Rejected",
    icon: <XCircle className="size-5" />,
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
}

export default function BecomeSellerPage() {
  const router = useRouter()
  const { data: session } = useSession()

  const user = session?.user as
    | { role?: string; sellerStatus?: string }
    | undefined

  const [application, setApplication] = React.useState<Application | null>(
    null
  )
  const [isLoading, setIsLoading] = React.useState(true)
  const [businessName, setBusinessName] = React.useState("")
  const [businessDescription, setBusinessDescription] =
    React.useState("")
  const [nidOrDocument, setNidOrDocument] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    apiFetch<Application | null>("/api/seller-applications/me", {
      requireAuth: true,
    })
      .then((res) => {
        if (!cancelled) setApplication(res.data)
      })
      .catch(() => {
        // No application yet is fine
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // If already approved seller, redirect to seller dashboard
  React.useEffect(() => {
    if (
      user?.role === "seller" &&
      user?.sellerStatus === "approved"
    ) {
      router.push("/dashboard/seller")
    }
  }, [user?.role, user?.sellerStatus, router])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (businessName.trim().length < 2) {
      setError("Business name must be at least 2 characters.")
      return
    }
    if (businessDescription.trim().length < 10) {
      setError(
        "Business description must be at least 10 characters."
      )
      return
    }
    if (!nidOrDocument.trim()) {
      setError("NID or document reference is required.")
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      await apiFetch("/api/seller-applications", {
        method: "POST",
        body: {
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          nidOrDocument: nidOrDocument.trim(),
        },
        requireAuth: true,
      })
      setNotice(
        "Application submitted! An admin will review it shortly."
      )
      setBusinessName("")
      setBusinessDescription("")
      setNidOrDocument("")
      // Reload application status
      const res = await apiFetch<Application | null>(
        "/api/seller-applications/me",
        { requireAuth: true }
      )
      setApplication(res.data)
    } catch (err: unknown) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not submit application."
      )
    } finally {
      setSubmitting(false)
    }
  }

  const isApproved =
    user?.role === "seller" && user?.sellerStatus === "approved"
  const hasPendingApp = application?.status === "pending"

  return (
    <div className="space-y-6">
      <PageHeader
        title="Become a Seller"
        description="Submit your application to start selling on Bechedaw.com."
      />

      {notice && (
        <p
          role="status"
          className="rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success"
        >
          {notice}
        </p>
      )}

      {/* Application status */}
      {!isLoading && application && (
        <div
          className={cn(
            "flex items-start gap-3 rounded-[var(--radius-card)] border p-5",
            STATUS_CONFIG[application.status]?.className ||
              "border-border bg-muted"
          )}
        >
          {STATUS_CONFIG[application.status]?.icon}
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              {STATUS_CONFIG[application.status]?.label ||
                application.status}
            </p>
            <p className="text-sm opacity-90">
              {application.status === "pending" &&
                "Your application is under review. You'll be notified once it's decided."}
              {application.status === "approved" &&
                "Congratulations! You can now create listings."}
              {application.status === "rejected" &&
                "Your application was not approved. You can reapply with updated information."}
            </p>
            <p className="text-xs opacity-70">
              Business: {application.businessName} · Submitted{" "}
              {new Date(application.createdAt).toLocaleDateString(
                "en-BD"
              )}
            </p>
          </div>
        </div>
      )}

      {/* Form - only show if not pending and not approved */}
      {!isLoading && !hasPendingApp && !isApproved && (
        <form onSubmit={handleSubmit} className="card-surface space-y-5 p-6">
          <div className="space-y-1.5">
            <label
              htmlFor="business-name"
              className="text-sm font-semibold text-card-foreground"
            >
              Business Name *
            </label>
            <input
              id="business-name"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Rahman Electronics"
              className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="business-description"
              className="text-sm font-semibold text-card-foreground"
            >
              Business Description *
            </label>
            <textarea
              id="business-description"
              value={businessDescription}
              onChange={(e) =>
                setBusinessDescription(e.target.value)
              }
              rows={4}
              placeholder="Describe what you plan to sell..."
              className="w-full rounded-[var(--radius-button)] border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="nid"
              className="text-sm font-semibold text-card-foreground"
            >
              NID / Document Reference *
            </label>
            <input
              id="nid"
              type="text"
              value={nidOrDocument}
              onChange={(e) => setNidOrDocument(e.target.value)}
              placeholder="NID number or document link"
              className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
            />
            <p className="text-xs text-muted-foreground">
              For verification purposes only.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="rounded-[var(--radius-button)] border border-border bg-accent px-4 py-3 text-xs text-accent-foreground">
            <strong>Note:</strong> Your application will be reviewed
            by an admin. You can log in but cannot create listings
            until approved.
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full font-semibold"
          >
            {submitting ? "Submitting..." : "Submit Application"}
          </Button>
        </form>
      )}

      {/* Pending state info */}
      {!isLoading && hasPendingApp && (
        <div className="card-surface p-6 text-center">
          <Clock className="mx-auto mb-3 size-10 text-warning" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-card-foreground">
            Application Under Review
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We&apos;ll notify you once the admin reviews your
            application. This usually takes 1-2 business days.
          </p>
        </div>
      )}
    </div>
  )
}
