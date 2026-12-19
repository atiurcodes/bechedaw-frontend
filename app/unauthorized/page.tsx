import type { Metadata } from "next"
import Link from "next/link"
import { Home, LogIn, ShieldAlert } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Unauthorized Access | Bechedaw.com",
  description: "You do not have permission to view this page on Bechedaw.com.",
}

export default function UnauthorizedPage() {
  return (
    <main className="bg-background py-16 sm:py-24">
      <div className="container-app">
        <div className="card-surface mx-auto max-w-lg p-8 text-center shadow-md sm:p-10">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
            <ShieldAlert className="size-7" aria-hidden="true" />
          </div>

          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Access Restricted
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">
            Unauthorized Access
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            You do not have permission to view this page. Please sign in with an
            authorized account or return to the marketplace homepage.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "gap-2"
              )}
            >
              <Home className="size-4" aria-hidden="true" />
              <span>Return to Home</span>
            </Link>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "gap-2"
              )}
            >
              <LogIn className="size-4" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
