import { RoleGate } from "@/components/dashboard/role-gate"

// Buyer area: plain buyers + sellers (sellers also purchase items).
// Module-level constant keeps the array reference stable for RoleGate's effect.
const USER_AREA_ROLES = ["user", "seller"]

export default function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <RoleGate allowedRoles={USER_AREA_ROLES}>{children}</RoleGate>
}
