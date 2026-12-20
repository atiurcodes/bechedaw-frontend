import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Terms & Conditions | Bechedaw.com",
  description:
    "Marketplace terms for using Bechedaw.com — accounts, listings, orders, payments, returns, and community rules.",
}

const SECTIONS: readonly { id: string; title: string; paragraphs: readonly string[] }[] = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    paragraphs: [
      "By creating an account on Bechedaw.com or using any part of the marketplace, you agree to these Terms & Conditions and to our privacy practices regarding the information you provide. If you do not agree, please do not use the platform.",
      "These terms apply to all visitors, buyers, sellers, and administrators of Bechedaw.com.",
    ],
  },
  {
    id: "accounts",
    title: "2. Accounts & Eligibility",
    paragraphs: [
      "You must provide accurate, current information when registering and keep your credentials secure. You are responsible for all activity that occurs under your account.",
      "Buyers must be able to enter into a valid contract. Sellers must additionally apply and receive admin approval before listing any product. One person may not maintain multiple accounts to circumvent moderation or sanctions.",
    ],
  },
  {
    id: "listings",
    title: "3. Listings & Prohibited Items",
    paragraphs: [
      "Sellers must describe items truthfully, including condition, price, and location, and must own or be authorized to sell the items they list. Every listing is reviewed by an admin before it becomes publicly visible.",
      "Prohibited items include, but are not limited to: illegal goods, stolen property, counterfeit or replica products, weapons, controlled substances, and any item whose sale is restricted by law. Listings violating these rules are removed and may result in account suspension.",
    ],
  },
  {
    id: "orders",
    title: "4. Orders & Payment",
    paragraphs: [
      "Placing an order creates a binding commitment to purchase at the listed price. Payment is processed through Stripe during checkout; Bechedaw.com does not store your card details.",
      "An order is only confirmed once payment succeeds. Sellers are expected to ship confirmed orders promptly. Buyers agree to provide valid shipping details and to be available for delivery.",
    ],
  },
  {
    id: "shipping",
    title: "5. Shipping & Delivery",
    paragraphs: [
      "Delivery timeframes depend on the seller and courier. Sellers are responsible for handing the item to the courier in the condition described. Buyers should inspect items on arrival and report discrepancies promptly through the contact page or order details.",
    ],
  },
  {
    id: "refunds",
    title: "6. Returns & Refunds",
    paragraphs: [
      "If an order cannot be fulfilled or arrives significantly not as described, the buyer may request support. Refunds are issued through the platform back to the original payment method after admin review.",
      "Change-of-mind returns are at the seller's discretion unless stated otherwise on the listing. Opening a dispute does not guarantee a refund; each case is evaluated on its merits.",
    ],
  },
  {
    id: "reviews",
    title: "7. Reviews & Community Conduct",
    paragraphs: [
      "Reviews must reflect genuine transactions. Fake reviews, harassment, spam, and misleading off-platform payment requests are prohibited. Admins may remove content and restrict accounts that violate these rules.",
    ],
  },
  {
    id: "suspension",
    title: "8. Suspension & Termination",
    paragraphs: [
      "We may suspend or terminate accounts that breach these terms, engage in fraudulent activity, or put other users at risk. Sellers with pending or rejected applications cannot list products until approved.",
      "You may close your account at any time from your profile. Obligations incurred before closure (including completed orders) remain in effect.",
    ],
  },
  {
    id: "liability",
    title: "9. Limitation of Liability",
    paragraphs: [
      "Bechedaw.com provides the marketplace infrastructure and moderation tools, but transactions are between buyers and sellers. To the extent permitted by law, the platform is not liable for indirect or consequential damages arising from a transaction, interruption of service, or misuse of the platform.",
    ],
  },
  {
    id: "changes",
    title: "10. Changes to These Terms",
    paragraphs: [
      "We may update these terms as the marketplace evolves. Material changes will be announced on the platform. Continued use after an update constitutes acceptance of the revised terms.",
    ],
  },
  {
    id: "contact",
    title: "11. Contact",
    paragraphs: [
      "Questions about these terms can be sent to support@bechedaw.com or through our contact page.",
    ],
  },
] as const

export default function TermsPage() {
  return (
    <main className="bg-background py-10 sm:py-14">
      <div className="container-app">
        <div className="max-w-3xl">
          {/* Header */}
          <div className="space-y-2 border-b border-border pb-6">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Legal
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Terms & Conditions
            </h1>
            <p className="text-sm text-muted-foreground">
              Last updated: December 2026
            </p>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            These Terms & Conditions govern your use of Bechedaw.com, a
            community marketplace for buying and selling pre-owned goods.
            Please read them carefully — they explain what you can expect from
            us and what we expect from you.
          </p>

          {/* Sections */}
          <div className="mt-8 space-y-6">
            {SECTIONS.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="card-surface scroll-mt-24 p-6"
              >
                <h2 className="text-base font-semibold text-card-foreground">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-3">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 40)}
                      className="text-sm leading-relaxed text-muted-foreground"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Footer note */}
          <p className="mt-8 text-sm text-muted-foreground">
            Still have questions?{" "}
            <Link
              href="/contact"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Contact our team
            </Link>{" "}
            and we&apos;ll be happy to help.
          </p>
        </div>
      </div>
    </main>
  )
}
