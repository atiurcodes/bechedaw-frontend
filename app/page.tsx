import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"

export default function Page() {
  return (
    <main className="container-app py-10">
      <div className="flex flex-col gap-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Bechedaw.com Design System
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Theme &amp; Semantic Token Infrastructure
            </h1>
            <p className="text-sm text-muted-foreground">
              Default system theme with light, dark, and keyboard-accessible
              controls.
            </p>
          </div>
          <ThemeToggle />
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="card-surface space-y-4 p-6">
            <h2 className="text-base font-semibold text-card-foreground">
              Button &amp; Interactive Tokens
            </h2>
            <p className="text-sm text-muted-foreground">
              Buttons use a 10px radius and semantic primary, secondary,
              outline, ghost, and destructive tokens.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button>Primary Action</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
            </div>
          </div>

          <div className="card-surface space-y-4 p-6">
            <h2 className="text-base font-semibold text-card-foreground">
              Accessible Status Indicators
            </h2>
            <p className="text-sm text-muted-foreground">
              Status badges pair semantic color tokens with icons and text
              labels.
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-3 py-1.5 text-success">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                Verified Seller
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-button)] border border-warning/30 bg-warning/10 px-3 py-1.5 text-warning">
                <AlertTriangle className="size-3.5" aria-hidden="true" />
                Pending Approval
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-destructive">
                <XCircle className="size-3.5" aria-hidden="true" />
                Rejected
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
