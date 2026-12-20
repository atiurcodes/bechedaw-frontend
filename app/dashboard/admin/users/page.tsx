"use client"

import * as React from "react"
import { Ban, Eye, Search, ShieldCheck, UserX } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import { AccountDetailsDialog } from "@/components/dashboard/account-details-dialog"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/dashboard/dashboard-states"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/dashboard/data-table"
import { apiFetch, ApiError } from "@/lib/api-client"
import type { ApiPaginationMeta } from "@/lib/api-client"

interface AdminUser {
  _id: string
  id?: string
  name: string
  email: string
  role: string
  sellerStatus?: string
  isBanned?: boolean
  createdAt: string
  image?: string
}

type PendingAction =
  | { type: "ban"; user: AdminUser }
  | { type: "promote"; user: AdminUser }
  | null

const ROLE_OPTIONS = [
  { value: "", label: "All roles" },
  { value: "user", label: "Users" },
  { value: "seller", label: "Sellers" },
  { value: "admin", label: "Admins" },
]

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-BD", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export default function AdminUsersPage() {
  const [users, setUsers] = React.useState<AdminUser[]>([])
  const [meta, setMeta] = React.useState<ApiPaginationMeta | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    null
  )

  const [search, setSearch] = React.useState("")
  const [role, setRole] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [reloadKey, setReloadKey] = React.useState(0)

  const [pendingAction, setPendingAction] = React.useState<PendingAction>(
    null
  )
  const [acting, setActing] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)
  const [detailsUser, setDetailsUser] = React.useState<AdminUser | null>(
    null
  )

  React.useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams()
    if (search.trim()) params.set("search", search.trim())
    if (role) params.set("role", role)
    params.set("page", String(page))
    params.set("limit", "20")

    apiFetch<AdminUser[]>(`/api/users?${params.toString()}`, {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setUsers(res.data)
        setMeta(res.meta ?? null)
        setErrorMessage(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Failed to load users."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [search, role, page, reloadKey])

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPage(1)
    setReloadKey((k) => k + 1)
  }

  function handleRetry() {
    setIsLoading(true)
    setErrorMessage(null)
    setReloadKey((k) => k + 1)
  }

  async function handleConfirmAction() {
    if (!pendingAction) return
    setActing(true)
    setNotice(null)

    const userId = pendingAction.user.id || pendingAction.user._id

    try {
      if (pendingAction.type === "ban") {
        const nextBanned = !pendingAction.user.isBanned
        await apiFetch(`/api/users/${userId}/ban`, {
          method: "PATCH",
          body: { isBanned: nextBanned },
          requireAuth: true,
        })
        setNotice(
          nextBanned
            ? `${pendingAction.user.name} banned.`
            : `${pendingAction.user.name} unbanned.`
        )
      } else {
        await apiFetch(`/api/users/${userId}/promote`, {
          method: "PATCH",
          body: {},
          requireAuth: true,
        })
        setNotice(
          `${pendingAction.user.name} promoted to seller.`
        )
      }
      setPendingAction(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setNotice(
        err instanceof ApiError ? err.message : "Action failed."
      )
      setPendingAction(null)
    } finally {
      setActing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Users" />
        <TableSkeleton rows={6} />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <PageHeader title="Manage Users" />
        <ErrorState message={errorMessage} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Users"
        description="Search accounts, ban abusers or promote trusted users."
      />

      {notice && (
        <p
          role="status"
          className="rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success"
        >
          {notice}
        </p>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <form
          onSubmit={handleSearchSubmit}
          className="relative flex-1"
        >
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            aria-label="Search users"
            className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
          />
        </form>
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value)
            setPage(1)
          }}
          aria-label="Filter by role"
          className="h-10 cursor-pointer rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
        >
          {ROLE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {users.length === 0 ? (
        <EmptyState
          title="No users found"
          description="Try adjusting your search or filter."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  User
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Role
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Joined
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((user) => {
                const uid = user.id || user._id
                return (
                  <tr
                    key={uid}
                    className="transition-colors hover:bg-accent/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-bold text-primary-foreground">
                          {user.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={user.image}
                              alt=""
                              className="size-full object-cover"
                            />
                          ) : (
                            (user.name || "U").charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          user.role === "admin"
                            ? "inline-flex items-center rounded-[var(--radius-button)] bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive"
                            : user.role === "seller"
                              ? "inline-flex items-center rounded-[var(--radius-button)] bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary"
                              : "inline-flex items-center rounded-[var(--radius-button)] bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground"
                        }
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {user.isBanned ? (
                        <StatusBadge status="rejected" />
                      ) : user.role === "seller" ? (
                        <StatusBadge
                          status={user.sellerStatus || "pending"}
                        />
                      ) : (
                        <StatusBadge status="active" />
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailsUser(user)}
                          aria-label={`View details for ${user.name}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-border bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingAction({ type: "ban", user })
                          }
                          disabled={user.role === "admin"}
                          aria-label={
                            user.isBanned
                              ? `Unban ${user.name}`
                              : `Ban ${user.name}`
                          }
                          className={
                            user.isBanned
                              ? "inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-2.5 text-xs font-semibold text-success transition-colors hover:bg-success/20 disabled:opacity-40"
                              : "inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-2.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-40"
                          }
                        >
                          {user.isBanned ? (
                            <ShieldCheck className="size-3.5" aria-hidden="true" />
                          ) : (
                            <Ban className="size-3.5" aria-hidden="true" />
                          )}
                          {user.isBanned ? "Unban" : "Ban"}
                        </button>
                        {user.role === "user" && (
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({ type: "promote", user })
                            }
                            aria-label={`Promote ${user.name} to seller`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-button)] border border-border bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
                          >
                            <UserX className="size-3.5" aria-hidden="true" />
                            Promote
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {meta && (
            <div className="px-4 pt-2 pb-4">
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={pendingAction !== null}
        title={
          pendingAction?.type === "ban"
            ? pendingAction.user.isBanned
              ? "Unban user?"
              : "Ban user?"
            : "Promote to seller?"
        }
        message={
          pendingAction?.type === "ban"
            ? pendingAction.user.isBanned
              ? `${pendingAction.user.name} will be able to sign in and use the platform again.`
              : `${pendingAction.user.name} will no longer be able to sign in.`
            : `${pendingAction?.user.name} will gain seller privileges and an approved seller status.`
        }
        confirmLabel={
          pendingAction?.type === "ban"
            ? pendingAction?.user.isBanned
              ? "Unban"
              : "Ban"
            : "Promote"
        }
        destructive={pendingAction?.type === "ban" && !pendingAction.user.isBanned}
        loading={acting}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingAction(null)}
      />

      <AccountDetailsDialog
        open={detailsUser !== null}
        user={detailsUser}
        kind="buyer"
        onClose={() => setDetailsUser(null)}
      />
    </div>
  )
}
