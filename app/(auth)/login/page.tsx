import type { Metadata } from "next"

import { AuthShell } from "@/components/auth/auth-shell"
import { LoginForm } from "@/components/auth/login-form"

export const metadata: Metadata = {
  title: "Sign In | Bechedaw.com",
  description:
    "Sign in to your Bechedaw.com account to browse listings, manage orders, or sell pre-owned goods.",
}

export default function LoginPage() {
  return (
    <AuthShell
      badge="Welcome Back"
      title="Sign in to your account"
      subtitle="Enter your email and password to access your Bechedaw marketplace account."
    >
      <LoginForm />
    </AuthShell>
  )
}
