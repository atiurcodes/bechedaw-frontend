"use client"

import * as React from "react"
import Link from "next/link"
import { Mail, MapPin, ShoppingBag } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface FooterLink {
  label: string
  href: string
}

const MARKETPLACE_LINKS: readonly FooterLink[] = [
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Terms & Conditions", href: "/terms" },
] as const

const BUYER_LINKS: readonly FooterLink[] = [
  { label: "My Orders", href: "/dashboard/user/orders" },
  { label: "My Reviews", href: "/dashboard/user/reviews" },
  { label: "Become a Seller", href: "/become-seller" },
  { label: "Buyer Profile", href: "/dashboard/user/profile" },
] as const

const SELLER_LINKS: readonly FooterLink[] = [
  { label: "Start Selling", href: "/become-seller" },
  { label: "Seller Dashboard", href: "/dashboard/seller" },
  { label: "Create Listing", href: "/dashboard/seller/listings/create" },
  { label: "My Sales", href: "/dashboard/seller/sales" },
] as const

function XLogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function FacebookLogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.4v8h3.1z" />
    </svg>
  )
}

function InstagramLogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

export function Footer() {
  const [email, setEmail] = React.useState("")
  const [subscribed, setSubscribed] = React.useState(false)
  const currentYear = new Date().getFullYear()

  function handleNewsletterSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail("")
  }

  return (
    <footer className="border-t border-border bg-surface text-foreground">
      <div className="container-app py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand, Description, Contact & Social */}
          <div className="space-y-5 sm:col-span-2 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-[var(--radius-button)] py-0.5 text-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="flex size-9 items-center justify-center rounded-[var(--radius-button)] bg-primary text-primary-foreground shadow-sm">
                <ShoppingBag className="size-4.5" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight">
                Bechedaw<span className="text-primary">.com</span>
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              A trusted community marketplace for buying and selling pre-owned
              goods—featuring verified sellers, moderated listings, and secure
              online payments.
            </p>

            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="inline-flex items-center gap-2">
                <Mail className="size-4 text-primary" aria-hidden="true" />
                <span>support@bechedaw.com</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                <span>Dhaka, Bangladesh</span>
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Bechedaw on X"
                className={cn(
                  buttonVariants({ variant: "outline", size: "icon-sm" }),
                  "bg-background"
                )}
              >
                <XLogoIcon className="size-3.5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Bechedaw on Facebook"
                className={cn(
                  buttonVariants({ variant: "outline", size: "icon-sm" }),
                  "bg-background"
                )}
              >
                <FacebookLogoIcon className="size-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Bechedaw on Instagram"
                className={cn(
                  buttonVariants({ variant: "outline", size: "icon-sm" }),
                  "bg-background"
                )}
              >
                <InstagramLogoIcon className="size-3.5" />
              </a>
            </div>
          </div>

          {/* Marketplace Links */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm">
              {MARKETPLACE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Buyer Links */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">
              For Buyers
            </h3>
            <ul className="space-y-2.5 text-sm">
              {BUYER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Seller Links */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">
              For Sellers
            </h3>
            <ul className="space-y-2.5 text-sm">
              {SELLER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter (UI Only) */}
          <div className="space-y-3 sm:col-span-2 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">
              Stay Updated
            </h3>
            <p className="text-sm text-muted-foreground">
              Get fresh pre-owned finds and community updates.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-2">
              <label htmlFor="footer-newsletter" className="sr-only">
                Email address
              </label>
              <input
                id="footer-newsletter"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (subscribed) setSubscribed(false)
                }}
                placeholder="you@example.com"
                className="h-9 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none"
              />
              <button
                type="submit"
                className={cn(
                  buttonVariants({ variant: "default", size: "sm" }),
                  "w-full"
                )}
              >
                Subscribe
              </button>
              {subscribed && (
                <p className="text-xs font-medium text-success">
                  Thanks for subscribing!
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {currentYear} Bechedaw.com. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link
              href="/about"
              className="transition-colors hover:text-foreground"
            >
              About
            </Link>
            <Link
              href="/contact"
              className="transition-colors hover:text-foreground"
            >
              Contact
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
