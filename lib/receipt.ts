// Print-friendly order receipt (spec: "download receipt (paid orders)" on
// order details, "optional receipt" on the My Orders list). Opens a styled
// window the user can print or save as PDF — no backend receipt endpoint
// exists, so the receipt is generated from order data already on the page.

export interface OrderReceipt {
  orderId: string
  title: string
  amount: number
  createdAt: string
  paymentStatus: string
  status: string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

// Returns false when the popup is blocked so callers can show a toast.
export function openOrderReceipt(receipt: OrderReceipt): boolean {
  const win = window.open("", "_blank", "width=680,height=880")
  if (!win) return false

  const placedOn = new Date(receipt.createdAt).toLocaleDateString("en-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Receipt — ${escapeHtml(receipt.orderId)}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 40px 24px; background: #f6f7f9; color: #111827; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
  .receipt { max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 32px; }
  .brand { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #111827; padding-bottom: 16px; }
  .brand-name { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
  .brand-name span { color: #4f46e5; }
  .pill { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 999px; padding: 4px 10px; }
  h1 { font-size: 16px; margin: 24px 0 4px; }
  .muted { color: #6b7280; font-size: 13px; }
  .order-id { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; margin-top: 8px; overflow-wrap: anywhere; }
  .item { margin-top: 24px; padding: 14px 16px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
  td { padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
  td:last-child { text-align: right; color: #111827; font-weight: 600; }
  td:first-child { color: #6b7280; font-weight: 400; }
  .total td { border-bottom: none; border-top: 2px solid #111827; font-size: 16px; font-weight: 800; padding-top: 14px; }
  .total td:first-child { color: #111827; font-weight: 700; }
  .footer { margin-top: 28px; font-size: 11px; color: #9ca3af; line-height: 1.6; text-align: center; }
  .print-btn { display: block; width: 100%; margin-top: 20px; padding: 12px; background: #111827; color: #ffffff; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
  .print-btn:hover { background: #000000; }
  @media print { body { background: #ffffff; padding: 0; } .receipt { border: none; } .print-btn { display: none; } }
</style>
</head>
<body>
  <div class="receipt">
    <div class="brand">
      <div class="brand-name">Bechedaw<span>.com</span></div>
      <div class="pill">${escapeHtml(receipt.paymentStatus)}</div>
    </div>
    <h1>Payment Receipt</h1>
    <p class="muted">Order placed on ${placedOn}</p>
    <p class="order-id">Order #${escapeHtml(receipt.orderId)}</p>
    <div class="item">${escapeHtml(receipt.title)}</div>
    <table>
      <tr><td>Payment status</td><td>${escapeHtml(receipt.paymentStatus)}</td></tr>
      <tr><td>Order status</td><td>${escapeHtml(receipt.status)}</td></tr>
      <tr class="total"><td>Total paid</td><td>${formatBdt(receipt.amount)}</td></tr>
    </table>
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
    <p class="footer">Bechedaw.com &middot; Dhaka, Bangladesh &middot; support@bechedaw.com<br />Computer-generated receipt &mdash; no signature required.</p>
  </div>
</body>
</html>`

  win.document.write(html)
  win.document.close()
  win.focus()
  return true
}
