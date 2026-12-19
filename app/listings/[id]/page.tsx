import type { Metadata } from "next"

import { ListingDetailsView } from "@/components/listings/listing-details-view"

export const metadata: Metadata = {
  title: "Listing Details | Bechedaw.com",
  description:
    "View product details, condition, seller verification, and reviews on Bechedaw.com.",
}

export default async function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ListingDetailsView listingId={id} />
}
