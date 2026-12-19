"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
} from "lucide-react"

import { signOut } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

export interface SessionUser {
  id: string
  name: string
  email: string
  image?: string | null
  profileImage?: string | null
  role?: string | null
  sellerStatus?: string | null
}

interface UserMenuProps {
  user: SessionUser
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "U"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function getRoleDashboardPath(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin"
  if (role === "seller") return "/dashboard/seller"
  return "/dashboard/user"
}

export function getRoleProfilePath(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin"
  if (role === "seller") return "/dashboard/seller/profile"
  return "/dashboard/user/profile"
}

export function UserMenu({ user }: UserMenuProps) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [isLoggingOut, setIsLoggingOut] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  const avatarSrc = user.profileImage || user.image || null
  const role = user.role ?? "user"
  const isSeller = role === "seller"
  const dashboardHref = getRoleDashboardPath(role)
  const profileHref = getRoleProfilePath(role)
  const ordersHref = isSeller
    ? "/dashboard/seller/purchases"
    : "/dashboard/user/orders"

  React.useEffect(() => {
    if (!open) return

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleEscape)
    }
  }, [open])

  async function handleLogout() {
    setIsLoggingOut(true)
    try {
      await signOut()
      setOpen(false)
      router.push("/")
      router.refresh()
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Open user account menu"
        className="inline-flex items-center gap-2 rounded-full border border-border bg-background p-1 pr-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {avatarSrc ? (
          <Image
            src={avatarSrc}
            alt={user.name || "User profile"}
            width={32}
            height={32}
            unoptimized
            className="size-8 rounded-full object-cover"
          />
        ) : (
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {getInitials(user.name || user.email)}
          </span>
        )}
        <ChevronDown
          className={cn(
            "size-4 text-muted-foreground transition-transform duration-150",
            open && "rotate-180 text-foreground"
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="User menu"
          className="absolute right-0 mt-2 w-60 origin-top-right rounded-[var(--radius-card)] border border-border bg-popover p-1.5 text-popover-foreground shadow-md"
        >
          <div className="border-b border-border px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-foreground">
              {user.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>

          <div className="py-1">
            <Link
              href={dashboardHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <LayoutDashboard className="size-4 text-primary" aria-hidden="true" />
              <span>Dashboard</span>
            </Link>

            {isSeller && (
              <Link
                href="/dashboard/seller/listings"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <Package className="size-4 text-primary" aria-hidden="true" />
                <span>My Listings</span>
              </Link>
            )}

            <Link
              href={ordersHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <ShoppingBag className="size-4 text-primary" aria-hidden="true" />
              <span>My Orders</span>
            </Link>

            <Link
              href={profileHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <Settings className="size-4 text-primary" aria-hidden="true" />
              <span>Profile Settings</span>
            </Link>
          </div>

          <div className="border-t border-border pt-1">
            <button
              type="button"
              role="menuitem"
              disabled={isLoggingOut}
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-60"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
