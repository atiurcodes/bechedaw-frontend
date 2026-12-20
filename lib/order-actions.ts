// Maps an order status transition to its semantic endpoint from
// api/docs/API_REFERENCE.md (ship / deliver / refund). Statuses without a
// dedicated endpoint (e.g. cancelled) fall back to the generic
// PATCH /api/orders/:id/status, which reads `status` from the body.
const SEMANTIC_ACTION: Record<string, string> = {
  shipped: "ship",
  delivered: "deliver",
  refunded: "refund",
}

export function orderStatusUrl(orderId: string, status: string): string {
  const action = SEMANTIC_ACTION[status]
  return `/api/orders/${orderId}/${action ?? "status"}`
}
