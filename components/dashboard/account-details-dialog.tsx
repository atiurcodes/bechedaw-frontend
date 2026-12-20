"use client"

import * as React from "react"
import { RefreshCw, X } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { apiFetch } from "@/lib/api-client"

export interface AccountUser {
  _id: string
  name: string
  email: string
  role: string
  sellerStatus?: string
  isBanned?: boolean
  createdAt: string
  image?: string
}

interface AccountDetails extends AccountUser {
  phone?: string
  businessName?: string
  businessDescription?: string
  emailVerified?: boolean
}

interface OrderRow {
  _id: string
  amount: number
  status: string
  paymentStatus: string
  createdAt: string
  listingId: { title: string } | null
}

interface ListingRow {
  _id: string
  title: string
  price: number
  status: string
}

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-BD", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function Avatar({ user }: { user: AccountUser }) {
  return (
    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-sm font-bold text-primary-foreground">
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.image} alt="" className="size-full object-cover" />
      ) : (
        (user.name || "U").charAt(0).toUpperCase()
      )}
    </div>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm text-foreground">{value}</p>
    </div>
  )
}

function MiniTable({
  headers,
  children,
  emptyTitle,
  emptyDescription,
  isEmpty,
}: {
  headers: string[]
  children: React.ReactNode
  emptyTitle: string
  emptyDescription: string
  isEmpty: boolean
}) {
  if (isEmpty) {
    return (
      <div className="rounded-[var(--radius-button)] border border-border bg-muted/40 px-4 py-5 text-center">
        <p className="text-sm font-medium text-foreground">{emptyTitle}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {emptyDescription}
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-[var(--radius-button)] border border-border">
      <table className="w-full min-w-[480px] text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            {headers.map((h) => (
              <th
                key={h}
                className="px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  )
}

interface LoadStatus {
  key: string
  state: "error" | "done"
  message?: string
}

export function AccountDetailsDialog({
  open,
  user,
  kind,
  onClose,
}: {
  open: boolean
  user: AccountUser | null
  kind: "buyer" | "seller"
  onClose: () => void
}) {
  const [details, setDetails] = React.useState<AccountDetails | null>(null)
  const [orders, setOrders] = React.useState<OrderRow[]>([])
  const [listings, setListings] = React.useState<ListingRow[]>([])
  const [status, setStatus] = React.useState<LoadStatus | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const userId = user?._id ?? null
  const loadKey = userId ? `${userId}:${kind}` : null
  const isLoading =
    open && loadKey !== null && status?.key !== loadKey
  const isError = status !== null && status.key === loadKey && status.state === "error"

  React.useEffect(() => {
    if (!open || !userId || !loadKey) return
    let cancelled = false

    const orderQuery =
      kind === "seller" ? `sellerId=${userId}` : `buyerId=${userId}`

    const tasks: Promise<void>[] = [
      apiFetch<AccountDetails>(`/api/users/${userId}`, {
        requireAuth: true,
      }).then((res) => {
        if (!cancelled) setDetails(res.data)
      }),
      apiFetch<OrderRow[]>(
        `/api/orders/admin/all?${orderQuery}&limit=10`,
        { requireAuth: true }
      ).then((res) => {
        if (!cancelled) setOrders(res.data)
      }),
    ]

    if (kind === "seller") {
      tasks.push(
        apiFetch<ListingRow[]>(
          `/api/listings/admin/all?sellerId=${userId}&limit=10`,
          { requireAuth: true }
        ).then((res) => {
          if (!cancelled) setListings(res.data)
        })
      )
    }

    Promise.all(tasks)
      .then(() => {
        if (!cancelled)
          setStatus({ key: loadKey, state: "done" })
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setStatus({
            key: loadKey,
            state: "error",
            message:
              err instanceof Error
                ? err.message
                : "Failed to load account details.",
          })
      })

    return () => {
      cancelled = true
    }
  }, [open, userId, loadKey, kind, reloadKey])

  function handleClose() {
    setStatus(null)
    setDetails(null)
    setOrders([])
    setListings([])
    onClose()
  }

  function handleRetry() {
    setStatus(null)
    setReloadKey((k) => k + 1)
  }

  if (!open || !user) return null

  const profile: AccountDetails = details ?? user
  const isSeller = kind === "seller"

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-details-title"
    >
      <div
        className="card-surface flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar user={user} />
            <div className="min-w-0">
              <h2
                id="account-details-title"
                className="truncate text-sm font-semibold text-card-foreground"
              >
                {user.name}
              </h2>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close details"
            className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-button)] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {isLoading ? (
            <div className="space-y-4" aria-busy="true">
              <div className="h-16 animate-pulse rounded-[var(--radius-button)] bg-muted" />
              <div className="h-40 animate-pulse rounded-[var(--radius-button)] bg-muted" />
            </div>
          ) : isError ? (
            <div className="rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-4 py-5 text-center">
              <p className="text-sm font-medium text-destructive">
                {status?.message ?? "Failed to load account details."}
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Retry
              </button>
            </div>
          ) : (
            <>
              {/* Profile */}
              <section aria-label="Profile">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Profile
                </h3>
                <div className="mt-2 grid grid-cols-2 gap-4 rounded-[var(--radius-button)] border border-border bg-muted/30 p-4 sm:grid-cols-3">
                  <Field label="Role" value={profile.role} />
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Status
                    </p>
                    <div className="mt-1.5">
                      {profile.isBanned ? (
                        <span className="inline-flex items-center rounded-[var(--radius-button)] border border-destructive/20 bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
                          Suspended
                        </span>
                      ) : profile.role === "seller" ? (
                        <StatusBadge
                          status={profile.sellerStatus || "pending"}
                        />
                      ) : (
                        <StatusBadge status="active" />
                      )}
                    </div>
                  </div>
                  <Field
                    label="Joined"
                    value={formatDate(profile.createdAt)}
                  />
                  {profile.phone ? (
                    <Field label="Phone" value={profile.phone} />
                  ) : null}
                  {profile.businessName ? (
                    <div className="col-span-2 sm:col-span-3">
                      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Business
                      </p>
                      <p className="mt-1 text-sm font-medium text-foreground">
                        {profile.businessName}
                      </p>
                      {profile.businessDescription ? (
                        <p className="mt-0.5 text-sm whitespace-pre-line text-muted-foreground">
                          {profile.businessDescription}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </section>

              {/* Seller listings */}
              {isSeller && (
                <section aria-label="Listings">
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Listings
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      Latest 10
                    </span>
                  </div>
                  <div className="mt-2">
                    <MiniTable
                      headers={["Title", "Price", "Status"]}
                      isEmpty={listings.length === 0}
                      emptyTitle="No listings yet"
                      emptyDescription="This seller hasn't created any listings."
                    >
                      {listings.map((listing) => (
                        <tr key={listing._id}>
                          <td className="px-3 py-2 font-medium text-foreground">
                            {listing.title}
                          </td>
                          <td className="px-3 py-2 tabular-nums text-muted-foreground">
                            {formatBdt(listing.price)}
                          </td>
                          <td className="px-3 py-2">
                            <StatusBadge status={listing.status} />
                          </td>
                        </tr>
                      ))}
                    </MiniTable>
                  </div>
                </section>
              )}

              {/* Orders / sales */}
              <section aria-label={isSeller ? "Sales" : "Orders"}>
                <div className="flex items-baseline justify-between">
                  <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {isSeller ? "Sales" : "Recent Orders"}
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    Latest 10
                  </span>
                </div>
                <div className="mt-2">
                  <MiniTable
                    headers={["Product", "Amount", "Payment", "Status", "Date"]}
                    isEmpty={orders.length === 0}
                    emptyTitle={
                      isSeller ? "No sales yet" : "No orders yet"
                    }
                    emptyDescription={
                      isSeller
                        ? "Orders for this seller's listings will appear here."
                        : "Orders placed by this account will appear here."
                    }
                  >
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td className="px-3 py-2 font-medium text-foreground">
                          {order.listingId?.title || "Listing removed"}
                        </td>
                        <td className="px-3 py-2 font-semibold tabular-nums text-foreground">
                          {formatBdt(order.amount)}
                        </td>
                        <td className="px-3 py-2">
                          <StatusBadge status={order.paymentStatus} />
                        </td>
                        <td className="px-3 py-2">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </MiniTable>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
