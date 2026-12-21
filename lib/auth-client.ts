import { jwtClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000"

export const authClient = createAuthClient({
  baseURL: apiBaseUrl,
  plugins: [jwtClient()],
  fetchOptions: {
    credentials: "include",
  },
})

export const { signIn, signUp, signOut, useSession } = authClient

// Where each role lands after auth — used by the /login redirect, the
// dashboard hub, and RoleGate so all three agree on the destination.
export function getDashboardHome(role: string): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin"
    case "seller":
      return "/dashboard/seller"
    default:
      return "/dashboard/user"
  }
}
