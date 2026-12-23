import { Search, ShieldCheck, Star, UserPlus } from "lucide-react"

import {
  HowItWorksStep,
  type HowItWorksStepProps,
} from "@/components/home/how-it-works-step"

const HOW_IT_WORKS_STEPS: readonly HowItWorksStepProps[] = [
  {
    stepNumber: "01",
    title: "Create Your Account",
    description:
      "Sign up in seconds as a Buyer, or register as a Seller and get verified by an admin.",
    icon: UserPlus,
  },
  {
    stepNumber: "02",
    title: "List or Browse Listings",
    description:
      "Publish your pre-owned items for moderation or search and filter community listings.",
    icon: Search,
  },
  {
    stepNumber: "03",
    title: "Complete a Secure Transaction",
    description:
      "Confirm shipping details and pay safely online with server-verified Stripe checkout.",
    icon: ShieldCheck,
  },
  {
    stepNumber: "04",
    title: "Receive & Leave a Review",
    description:
      "Mark your order as delivered once it arrives and share a trusted rating and review.",
    icon: Star,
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
            How BecheDaw.com Works
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Four clear steps designed to make buying and selling pre-owned
            items safe, verified, and effortless.
          </p>
        </div>

        <div className="relative">
          {/* Subtle desktop connecting line between steps */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 right-[12%] left-[12%] hidden border-t-2 border-dashed border-primary/30 lg:block"
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <HowItWorksStep key={step.stepNumber} {...step} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
