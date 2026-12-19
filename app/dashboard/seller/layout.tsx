import { RoleGate } from "@/components/dashboard/role-gate"

// Seller area: only role === "seller".
// RoleGate additionally redirects sellers whose sellerStatus !== "approved"
// to /dashboard/user/become-seller.
const SELLER_ROLES = ["seller"]

export default function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <RoleGate allowedRoles={SELLER_ROLES}>{children}</RoleGate>
}
