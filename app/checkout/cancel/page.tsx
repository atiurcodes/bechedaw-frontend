import { redirect } from "next/navigation"

// Legacy alias: Stripe checkout sessions created before the /payment/*
// rename still point here. The static segment wins over [listingId],
// and the query string (orderId, listingId) is forwarded.
export default async function CheckoutCancelAlias({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(sp)) {
    if (typeof value === "string") params.set(key, value)
  }
  const qs = params.toString()
  redirect(`/payment/cancel${qs ? `?${qs}` : ""}`)
}
