import type { Metadata } from "next"
import { Clock, Mail, MapPin, MessageSquare } from "lucide-react"

import { ContactForm } from "@/components/contact/contact-form"

export const metadata: Metadata = {
  title: "Contact Us | Bechedaw.com",
  description:
    "Get in touch with the Bechedaw.com team — support, seller applications, order issues, and listing reports.",
}

const CONTACT_CHANNELS: readonly {
  icon: typeof Mail
  title: string
  detail: string
  note: string
}[] = [
  {
    icon: Mail,
    title: "Email Support",
    detail: "support@bechedaw.com",
    note: "Best for account, order, and payment questions.",
  },
  {
    icon: MapPin,
    title: "Office",
    detail: "Dhaka, Bangladesh",
    note: "Community operations and seller verification.",
  },
  {
    icon: Clock,
    title: "Response Time",
    detail: "Within 1 business day",
    note: "Saturday – Thursday, 9:00 – 18:00 (BST).",
  },
] as const

export default function ContactPage() {
  return (
    <main className="bg-background py-10 sm:py-14">
      <div className="container-app space-y-8">
        {/* Header */}
        <div className="space-y-1.5 border-b border-border pb-6">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Contact
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            We&apos;re here to help
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Questions about an order, a listing, or becoming a seller? Reach
            out and the Bechedaw.com team will get back to you.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Contact channels */}
          <div className="space-y-5 lg:col-span-5">
            {CONTACT_CHANNELS.map((channel) => (
              <div key={channel.title} className="card-surface flex gap-4 p-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-button)] border border-primary/15 bg-accent text-accent-foreground">
                  <channel.icon className="size-5" aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <h2 className="text-sm font-semibold text-card-foreground">
                    {channel.title}
                  </h2>
                  <p className="text-base font-semibold text-primary">
                    {channel.detail}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {channel.note}
                  </p>
                </div>
              </div>
            ))}

            <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-primary/20 bg-primary/5 p-4">
              <MessageSquare
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <p className="text-sm leading-relaxed text-foreground">
                <span className="font-semibold">Quick tip:</span> For order
                issues, include your order ID (found in My Orders) so we can
                resolve it faster.
              </p>
            </div>
          </div>

          {/* Inquiry form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </main>
  )
}
