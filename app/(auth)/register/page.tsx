import type { Metadata } from "next"

import { AuthShell } from "@/components/auth/auth-shell"
import { RegisterForm } from "@/components/auth/register-form"

export const metadata: Metadata = {
  title: "Create Account | Bechedaw.com",
  description:
    "Create your Bechedaw.com account to buy and sell quality pre-owned goods in your community.",
}

export default function RegisterPage() {
  return (
    <AuthShell
      badge="Get Started"
      title="Create your account"
      subtitle="Join Bechedaw.com to discover verified pre-owned deals or start selling."
    >
      <RegisterForm />
    </AuthShell>
  )
}
