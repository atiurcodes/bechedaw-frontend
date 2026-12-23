"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronLeft,
  FolderOpen,
  Heart,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Receipt,
  Settings,
  ShoppingBag,
  Star,
  Tag,
  User,
  Users,
  Wallet,
} from "lucide-react"

import { NotificationBell } from "@/components/dashboard/notification-bell"
import { useSession, signOut } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
  roles: string[]
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: <LayoutDashboard className="size-4" />,
    roles: ["user", "seller", "admin"],
  },
  {
    label: "My Orders",
    href: "/dashboard/user/orders",
    icon: <ListOrdered className="size-4" />,
    roles: ["user"],
  },
  {
    label: "My Purchases",
    href: "/dashboard/seller/purchases",
    icon: <ShoppingBag className="size-4" />,
    roles: ["seller"],
  },
  {
    label: "My Payments",
    href: "/dashboard/user/payments",
    icon: <Receipt className="size-4" />,
    roles: ["user", "seller"],
  },
  {
    label: "My Reviews",
    href: "/dashboard/user/reviews",
    icon: <Star className="size-4" />,
    roles: ["user", "seller"],
  },
  {
    label: "Wishlist",
    href: "/dashboard/user/wishlist",
    icon: <Heart className="size-4" />,
    roles: ["user", "seller"],
  },
  {
    label: "Become a Seller",
    href: "/dashboard/user/become-seller",
    icon: <ShoppingBag className="size-4" />,
    roles: ["user"],
  },
  {
    label: "My Listings",
    href: "/dashboard/seller/listings",
    icon: <FolderOpen className="size-4" />,
    roles: ["seller"],
  },
  {
    label: "Create Listing",
    href: "/dashboard/seller/listings/create",
    icon: <Package className="size-4" />,
    roles: ["seller"],
  },
  {
    label: "My Sales",
    href: "/dashboard/seller/sales",
    icon: <Wallet className="size-4" />,
    roles: ["seller"],
  },
  {
    label: "Manage Users",
    href: "/dashboard/admin/users",
    icon: <Users className="size-4" />,
    roles: ["admin"],
  },
  {
    label: "Manage Sellers",
    href: "/dashboard/admin/sellers",
    icon: <User className="size-4" />,
    roles: ["admin"],
  },
  {
    label: "Manage Listings",
    href: "/dashboard/admin/listings",
    icon: <FolderOpen className="size-4" />,
    roles: ["admin"],
  },
  {
    label: "Manage Categories",
    href: "/dashboard/admin/categories",
    icon: <Tag className="size-4" />,
    roles: ["admin"],
  },
  {
    label: "Manage Orders",
    href: "/dashboard/admin/orders",
    icon: <ListOrdered className="size-4" />,
    roles: ["admin"],
  },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: <Receipt className="size-4" />,
    roles: ["admin"],
  },
  {
    label: "Reviews",
    href: "/dashboard/admin/reviews",
    icon: <MessageSquare className="size-4" />,
    roles: ["admin"],
  },
  {
    label: "Profile",
    href: "/dashboard/seller/profile",
    icon: <Settings className="size-4" />,
    roles: ["seller"],
  },
  {
    label: "Profile",
    href: "/dashboard/user/profile",
    icon: <Settings className="size-4" />,
    roles: ["user"],
  },
  {
    label: "Profile",
    href: "/dashboard/profile",
    icon: <Settings className="size-4" />,
    roles: ["admin"],
  },
]

// Longest matching href wins, so nested routes (e.g. /dashboard/seller/listings/create)
// highlight their own item instead of every ancestor including Overview.
function findActiveNav(
  pathname: string,
  nav: NavItem[]
): NavItem | undefined {
  let active: NavItem | undefined
  for (const item of nav) {
    if (
      pathname === item.href ||
      pathname.startsWith(`${item.href}/`)
    ) {
      if (!active || item.href.length > active.href.length) {
        active = item
      }
    }
  }
  return active
}

export function DashboardShell({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)

  const user = session?.user as
    | {
        role?: string
        sellerStatus?: string
        name?: string
        email?: string
      }
    | undefined

  const role = user?.role || "user"

  React.useEffect(() => {
    if (isPending) return
    if (!session) {
      router.push("/login")
      return
    }
    if (role === "seller" && user?.sellerStatus !== "approved") {
      router.push("/dashboard/user/become-seller")
    }
  }, [session, isPending, role, user?.sellerStatus, router])

  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  const filteredNav = NAV_ITEMS.filter((item) =>
    item.roles.includes(role)
  )
  const activeNav = findActiveNav(pathname, filteredNav)

  return (
    <div className="flex min-h-screen bg-background">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-card transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-border px-4 py-4">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-lg font-bold text-primary">
                Bechedaw
              </span>
              <span className="text-xs text-muted-foreground">
                .com
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden"
              aria-label="Close sidebar"
            >
              <ChevronLeft className="size-5 text-muted-foreground" />
            </button>
          </div>

          <div className="px-4 py-3">
            <span
              className={cn(
                "inline-flex items-center rounded-[var(--radius-button)] px-2.5 py-1 text-xs font-semibold",
                role === "admin"
                  ? "bg-destructive/10 text-destructive"
                  : role === "seller"
                    ? "bg-primary/10 text-primary"
                    : "bg-success/10 text-success"
              )}
            >
              {role === "admin"
                ? "Administrator"
                : role === "seller"
                  ? "Seller"
                  : "Buyer"}
            </span>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
            {filteredNav.map((item) => {
              const isActive = item.href === activeNav?.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-[var(--radius-button)] px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="border-t border-border p-3">
            <button
              onClick={async () => {
                await signOut()
                router.push("/")
              }}
              className="flex w-full items-center gap-3 rounded-[var(--radius-button)] px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="size-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="size-5 text-muted-foreground" />
            </button>
            <h1 className="text-sm font-semibold text-foreground">
              {activeNav?.label || "Dashboard"}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <Link
              href="/"
              className="hidden text-sm font-medium text-muted-foreground hover:text-foreground sm:block"
            >
              View Site
            </Link>
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-foreground">
                  {user?.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {user?.email}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
