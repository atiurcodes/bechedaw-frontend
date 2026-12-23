"use client"

import * as React from "react"
import { Bell, CheckCheck } from "lucide-react"

import { apiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface NotificationItem {
  _id: string
  type: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
}

interface NotificationsPayload {
  notifications: NotificationItem[]
  unreadCount: number
}

function formatShortTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString("en-BD", {
    month: "short",
    day: "numeric",
  })
}

export function NotificationBell() {
  const [open, setOpen] = React.useState(false)
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(
    []
  )
  const [unreadCount, setUnreadCount] = React.useState(0)
  const containerRef = React.useRef<HTMLDivElement>(null)

  const refreshNotifications = React.useCallback(async () => {
    try {
      const res = await apiFetch<NotificationsPayload>("/api/notifications", {
        requireAuth: true,
      })
      setNotifications(res.data.notifications)
      setUnreadCount(res.data.unreadCount)
    } catch {
      // Ignore silent background errors
    }
  }, [])

  React.useEffect(() => {
    let cancelled = false
    apiFetch<NotificationsPayload>("/api/notifications", {
      requireAuth: true,
    })
      .then((res) => {
        if (cancelled) return
        setNotifications(res.data.notifications)
        setUnreadCount(res.data.unreadCount)
      })
      .catch(() => {
        // Ignore silent background errors
      })

    return () => {
      cancelled = true
    }
  }, [])

  React.useEffect(() => {
    if (!open) return

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleEscape)
    }
  }, [open])

  async function handleMarkRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    )
    setUnreadCount((c) => Math.max(0, c - 1))
    try {
      await apiFetch(`/api/notifications/${id}/read`, {
        method: "PATCH",
        requireAuth: true,
      })
    } catch {
      void refreshNotifications()
    }
  }

  async function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    setUnreadCount(0)
    try {
      await apiFetch("/api/notifications/read-all", {
        method: "PATCH",
        requireAuth: true,
      })
    } catch {
      void refreshNotifications()
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open
          setOpen(next)
          if (next) void refreshNotifications()
        }}
        aria-expanded={open}
        aria-label={`Notifications (${unreadCount} unread)`}
        className="relative inline-flex size-9 items-center justify-center rounded-[var(--radius-button)] border border-border bg-background text-foreground transition-colors hover:border-primary/40 hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Bell className="size-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-4 font-bold text-primary-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Dashboard notifications"
          className="absolute right-0 mt-2 w-80 origin-top-right rounded-[var(--radius-card)] border border-border bg-popover text-popover-foreground shadow-md"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <CheckCheck className="size-3.5" aria-hidden="true" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-muted-foreground">
                You&apos;re all caught up! No notifications yet.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {notifications.map((item) => (
                  <li key={item._id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!item.isRead) void handleMarkRead(item._id)
                      }}
                      className={cn(
                        "flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-accent/50",
                        !item.isRead && "bg-accent/30"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-1.5 size-2 shrink-0 rounded-full",
                          item.isRead ? "bg-transparent" : "bg-primary"
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-semibold text-foreground">
                            {item.title}
                          </p>
                          <span className="shrink-0 text-[10px] text-muted-foreground">
                            {formatShortTime(item.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {item.message}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
