import { RoleGate } from "@/components/dashboard/role-gate"

// Admin area: only role === "admin".
const ADMIN_ROLES = ["admin"]

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <RoleGate allowedRoles={ADMIN_ROLES}>{children}</RoleGate>
}
