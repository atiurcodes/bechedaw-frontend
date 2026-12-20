import { Search, ShieldCheck, UserPlus } from "lucide-react"

import {
  HowItWorksStep,
  type HowItWorksStepProps,
} from "@/components/home/how-it-works-step"

const HOW_IT_WORKS_STEPS: readonly HowItWorksStepProps[] = [
  {
    stepNumber: "01",
    title: "Create Your Account",
    description:
      "Sign up in seconds as a buyer, or apply as a verified seller to start listing your pre-owned goods.",
    icon: UserPlus,
  },
  {
    stepNumber: "02",
    title: "Explore Listings",
    description:
      "Browse moderated categories, filter by price, condition, and location, or get instant help from our AI assistant.",
    icon: Search,
  },
  {
    stepNumber: "03",
    title: "Buy & Sell Securely",
    description:
      "Complete protected online payments, track your order delivery, and share trusted community reviews.",
    icon: ShieldCheck,
  },
] as const

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-b border-border bg-card py-16 sm:py-22"
    >
      <div className="container-app space-y-12">
        <div className="mx-auto max-w-2xl space-y-2.5 text-center">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Simple Process
          </p>
          <h2
            id="how-it-works-heading"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            How Bechedaw Works
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            A clear, moderated workflow designed to make buying and selling
            pre-owned items safe and effortless.
          </p>
        </div>

        <div className="relative">
          {/* Subtle desktop connecting line between steps */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 right-[16%] left-[16%] hidden border-t-2 border-dashed border-primary/30 lg:block"
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <HowItWorksStep key={step.stepNumber} {...step} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
