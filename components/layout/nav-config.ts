export interface NavLinkItem {
  label: string
  href: string
}

export const PRIMARY_NAV_LINKS: readonly NavLinkItem[] = [
  { label: "Browse", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About", href: "/about" },
] as const

export const AUTH_NAV_LINKS = {
  signIn: { label: "Sign In", href: "/login" },
  register: { label: "Register", href: "/register" },
  sellItem: { label: "Sell Item", href: "/sell" },
} as const
