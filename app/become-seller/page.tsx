import { redirect } from "next/navigation"

// Spec route: /become-seller (also accessible via
// /dashboard/user/become-seller). The dashboard path hosts the actual
// form + application status view and handles auth/role gating there.
export default function BecomeSellerPage() {
  redirect("/dashboard/user/become-seller")
}
