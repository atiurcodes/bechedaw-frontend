import Link from "next/link"
import { Compass, Home, SearchX } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    <main className="bg-background py-16 sm:py-24">
      <div className="container-app">
        <div className="card-surface mx-auto max-w-lg p-8 text-center shadow-md sm:p-10">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full border border-primary/20 bg-accent text-accent-foreground">
            <SearchX className="size-7" aria-hidden="true" />
          </div>

          <p className="font-mono text-xs font-semibold tracking-wider text-primary uppercase">
            Error 404
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The page or listing you are looking for may have been moved,
            removed, or is no longer available.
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
              href="/listings"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "gap-2"
              )}
            >
              <Compass className="size-4" aria-hidden="true" />
              <span>Browse Listings</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
