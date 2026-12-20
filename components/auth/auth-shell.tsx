import Link from "next/link"
import { BadgeCheck, Lock, ShieldCheck, ShoppingBag } from "lucide-react"

interface AuthShellProps {
  title: string
  subtitle: string
  badge: string
  children: React.ReactNode
}

const AUTH_HIGHLIGHTS = [
  {
    icon: BadgeCheck,
    title: "Verified Community Sellers",
    description:
      "Seller accounts go through admin review before publishing items.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated Listings",
    description:
      "Every listing is reviewed to keep product details clear and trustworthy.",
  },
  {
    icon: Lock,
    title: "Protected Checkout",
    description:
      "Built around server-verified online payments and order tracking.",
  },
] as const

export function AuthShell({ title, subtitle, badge, children }: AuthShellProps) {
  return (
    <main className="bg-background py-10 sm:py-14 lg:py-16">
      <div className="container-app">
        <div className="mx-auto grid max-w-5xl items-stretch gap-8 lg:grid-cols-12">
          {/* Left Marketplace Trust Panel (Desktop) */}
          <aside className="hidden flex-col justify-between rounded-[var(--radius-card)] border border-border bg-section-alt p-8 lg:col-span-5 lg:flex">
            <div className="space-y-6">
              <Link
                href="/"
                className="inline-flex items-center gap-2.5 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="flex size-9 items-center justify-center rounded-[var(--radius-button)] bg-primary text-primary-foreground shadow-sm">
                  <ShoppingBag className="size-4.5" aria-hidden="true" />
                </span>
                <span className="text-lg font-bold tracking-tight">
                  Bechedaw<span className="text-primary">.com</span>
                </span>
              </Link>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                  {badge}
                </p>
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  Buy &amp; sell pre-owned goods with confidence.
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Join a moderated community marketplace designed for safe,
                  transparent second-hand trade.
                </p>
              </div>

              <ul className="space-y-4 pt-2">
                {AUTH_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.title} className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-button)] border border-primary/15 bg-accent text-accent-foreground">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-foreground">
                          {item.title}
                        </p>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>

            <p className="border-t border-border pt-5 text-xs text-muted-foreground">
              Need help?{" "}
              <Link
                href="/contact"
                className="font-medium text-primary hover:underline"
              >
                Contact Bechedaw Support
              </Link>
            </p>
          </aside>

          {/* Right Form Card */}
          <section
            aria-labelledby="auth-heading"
            className="card-surface p-6 shadow-md sm:p-8 lg:col-span-7"
          >
            <div className="mb-6 space-y-1.5">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase lg:hidden">
                {badge}
              </p>
              <h1
                id="auth-heading"
                className="text-2xl font-bold tracking-tight text-card-foreground"
              >
                {title}
              </h1>
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            </div>

            {children}
          </section>
        </div>
      </div>
    </main>
  )
}
