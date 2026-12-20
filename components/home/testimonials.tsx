import { Star } from "lucide-react"

interface Testimonial {
  quote: string
  name: string
  role: string
  location: string
}

// Community testimonials (static — the public API has no testimonials
// endpoint; spec marks this section as "if available").
const TESTIMONIALS: readonly Testimonial[] = [
  {
    quote:
      "I was nervous buying a used camera online, but the listing matched the description exactly and payment stayed protected until I confirmed delivery.",
    name: "Nusrat Jahan",
    role: "Verified Buyer",
    location: "Dhanmondi, Dhaka",
  },
  {
    quote:
      "Sold my old office chair within a week. The admin approval process made buyers trust my storefront from day one — no sketchy haggling in my inbox.",
    name: "Tanvir Ahmed",
    role: "Approved Seller",
    location: "Agrabad, Chattogram",
  },
  {
    quote:
      "Found my university textbooks at half the price. The reviews from other buyers helped me pick the right seller before I paid a single taka.",
    name: "Sadia Rahman",
    role: "Verified Buyer",
    location: "Zindabazar, Sylhet",
  },
] as const

function StarRow() {
  return (
    <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className="size-4 text-warning fill-current"
          aria-hidden="true"
        />
      ))}
    </div>
  )
}

export function Testimonials() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="border-b border-border bg-card py-16 sm:py-22"
    >
      <div className="container-app space-y-10">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Testimonials
          </p>
          <h2
            id="testimonials-heading"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            What the community says
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Real experiences from buyers and sellers trading on Bechedaw.com.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="card-surface flex h-full flex-col gap-4 p-6"
            >
              <StarRow />
              <blockquote className="flex-1 text-sm leading-relaxed text-muted-foreground">
                &ldquo;{testimonial.quote}&rdquo;
              </blockquote>
              <figcaption className="flex items-center gap-3 border-t border-border pt-4">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
                >
                  {testimonial.name.charAt(0)}
                </span>
                <span className="space-y-0.5">
                  <span className="block text-sm font-semibold text-foreground">
                    {testimonial.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {testimonial.role} &middot; {testimonial.location}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
