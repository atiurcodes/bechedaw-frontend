"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  X,
} from "lucide-react"

import {
  AUTH_NAV_LINKS,
  PRIMARY_NAV_LINKS,
} from "@/components/layout/nav-config"
import {
  getRoleDashboardPath,
  getRoleProfilePath,
  type SessionUser,
  UserMenu,
} from "@/components/layout/user-menu"
import { ThemeToggle } from "@/components/theme-toggle"
import { buttonVariants } from "@/components/ui/button"
import { signOut, useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [isLoggingOut, setIsLoggingOut] = React.useState(false)

  const currentUser = session?.user as SessionUser | undefined
  const userRole = currentUser?.role ?? "user"
  const isSeller = userRole === "seller"

  React.useEffect(() => {
    if (!mobileMenuOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [mobileMenuOpen])

  function closeMobileMenu() {
    setMobileMenuOpen(false)
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = searchQuery.trim()
    closeMobileMenu()
    if (trimmed) {
      router.push(`/listings?search=${encodeURIComponent(trimmed)}`)
    } else {
      router.push("/listings")
    }
  }

  async function handleMobileLogout() {
    setIsLoggingOut(true)
    try {
      await signOut()
      closeMobileMenu()
      router.push("/")
      router.refresh()
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card/95 backdrop-blur-sm supports-[backdrop-filter]:bg-card/85">
      <div className="container-app flex h-16 items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="inline-flex shrink-0 items-center gap-2.5 rounded-[var(--radius-button)] py-1 text-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="flex size-9 items-center justify-center rounded-[var(--radius-button)] bg-primary text-primary-foreground shadow-sm">
            <ShoppingBag className="size-4.5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Bechedaw<span className="text-primary">.com</span>
          </span>
        </Link>

        {/* Center: Primary Navigation (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {PRIMARY_NAV_LINKS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`)

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-[var(--radius-button)] px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-accent-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Right: Search, Theme, Auth / User Menu (Desktop) */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Search marketplace listings"
            className="relative flex items-center"
          >
            <Search
              className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items..."
              aria-label="Search items"
              className="h-9 w-44 rounded-[var(--radius-button)] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none xl:w-56"
            />
          </form>

          <ThemeToggle />

          <div className="flex items-center gap-2 pl-1">
            {isPending ? (
              <div
                aria-label="Loading account"
                className="h-9 w-28 animate-pulse rounded-[var(--radius-button)] bg-muted"
              />
            ) : currentUser ? (
              <>
                <Link
                  href={getRoleDashboardPath(userRole)}
                  className={buttonVariants({
                    variant: "outline",
                    size: "default",
                  })}
                >
                  <LayoutDashboard className="size-4 text-primary" aria-hidden="true" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  href={AUTH_NAV_LINKS.sellItem.href}
                  className={buttonVariants({
                    variant: "default",
                    size: "default",
                  })}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  {AUTH_NAV_LINKS.sellItem.label}
                </Link>
                <UserMenu user={currentUser} />
              </>
            ) : (
              <>
                <Link
                  href={AUTH_NAV_LINKS.signIn.href}
                  className={buttonVariants({
                    variant: "ghost",
                    size: "default",
                  })}
                >
                  {AUTH_NAV_LINKS.signIn.label}
                </Link>
                <Link
                  href={AUTH_NAV_LINKS.register.href}
                  className={buttonVariants({
                    variant: "outline",
                    size: "default",
                  })}
                >
                  {AUTH_NAV_LINKS.register.label}
                </Link>
                <Link
                  href={AUTH_NAV_LINKS.sellItem.href}
                  className={buttonVariants({
                    variant: "default",
                    size: "default",
                  })}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  {AUTH_NAV_LINKS.sellItem.label}
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Controls: User Menu (if logged in) + Theme Toggle + Menu Trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          {!isPending && currentUser && <UserMenu user={currentUser} />}
          <ThemeToggle />
          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-menu"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={cn(
              buttonVariants({ variant: "outline", size: "icon" }),
              "shrink-0"
            )}
          >
            {mobileMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-menu"
          className="border-t border-border bg-card lg:hidden"
        >
          <div className="container-app flex flex-col gap-4 py-4">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Search marketplace listings"
              className="relative flex items-center"
            >
              <Search
                className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pre-owned items..."
                aria-label="Search pre-owned items"
                className="h-10 w-full rounded-[var(--radius-button)] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
              />
            </form>

            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {PRIMARY_NAV_LINKS.map((item) => {
                const isActive =
                  pathname === item.href || pathname.startsWith(`${item.href}/`)

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobileMenu}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "rounded-[var(--radius-button)] px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-accent text-accent-foreground"
                        : "text-foreground hover:bg-accent/60 hover:text-accent-foreground"
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>

            {isPending ? (
              <div className="h-10 w-full animate-pulse rounded-[var(--radius-button)] bg-muted" />
            ) : currentUser ? (
              <div className="flex flex-col gap-1 border-t border-border pt-3">
                <Link
                  href={getRoleDashboardPath(userRole)}
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2.5 rounded-[var(--radius-button)] px-3 py-2.5 text-sm font-medium text-foreground hover:bg-accent/60"
                >
                  <LayoutDashboard className="size-4 text-primary" aria-hidden="true" />
                  <span>Dashboard</span>
                </Link>
                {isSeller && (
                  <Link
                    href="/dashboard/seller/listings"
                    onClick={closeMobileMenu}
                    className="flex items-center gap-2.5 rounded-[var(--radius-button)] px-3 py-2.5 text-sm font-medium text-foreground hover:bg-accent/60"
                  >
                    <Package className="size-4 text-primary" aria-hidden="true" />
                    <span>My Listings</span>
                  </Link>
                )}
                <Link
                  href={
                    isSeller
                      ? "/dashboard/seller/purchases"
                      : "/dashboard/user/orders"
                  }
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2.5 rounded-[var(--radius-button)] px-3 py-2.5 text-sm font-medium text-foreground hover:bg-accent/60"
                >
                  <ShoppingBag className="size-4 text-primary" aria-hidden="true" />
                  <span>My Orders</span>
                </Link>
                <Link
                  href={getRoleProfilePath(userRole)}
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2.5 rounded-[var(--radius-button)] px-3 py-2.5 text-sm font-medium text-foreground hover:bg-accent/60"
                >
                  <Settings className="size-4 text-primary" aria-hidden="true" />
                  <span>Profile Settings</span>
                </Link>
                <Link
                  href={AUTH_NAV_LINKS.sellItem.href}
                  onClick={closeMobileMenu}
                  className={cn(
                    buttonVariants({ variant: "default", size: "default" }),
                    "mt-2 w-full"
                  )}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  {AUTH_NAV_LINKS.sellItem.label}
                </Link>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={handleMobileLogout}
                  className="mt-1 flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-60"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row">
                <Link
                  href={AUTH_NAV_LINKS.signIn.href}
                  onClick={closeMobileMenu}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "default" }),
                    "w-full sm:flex-1"
                  )}
                >
                  {AUTH_NAV_LINKS.signIn.label}
                </Link>
                <Link
                  href={AUTH_NAV_LINKS.register.href}
                  onClick={closeMobileMenu}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "default" }),
                    "w-full sm:flex-1"
                  )}
                >
                  {AUTH_NAV_LINKS.register.label}
                </Link>
                <Link
                  href={AUTH_NAV_LINKS.sellItem.href}
                  onClick={closeMobileMenu}
                  className={cn(
                    buttonVariants({ variant: "default", size: "default" }),
                    "w-full sm:flex-1"
                  )}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  {AUTH_NAV_LINKS.sellItem.label}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
