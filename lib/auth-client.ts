import { jwtClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

const SESSION_TOKEN_KEY = "bechedaw_session_token"

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000"

export const authClient = createAuthClient({
  baseURL: apiBaseUrl,
  plugins: [jwtClient()],
  fetchOptions: {
    credentials: "include",
    auth: {
      type: "Bearer",
      token: () => {
        if (typeof window === "undefined") return undefined
        return window.localStorage.getItem(SESSION_TOKEN_KEY) ?? undefined
      },
    },
    onResponse: (context) => {
      if (typeof window === "undefined") return
      const authToken = context.response.headers.get("set-auth-token")
      if (authToken) {
        window.localStorage.setItem(SESSION_TOKEN_KEY, authToken)
      }
      if (context.request.url.toString().includes("/sign-out")) {
        window.localStorage.removeItem(SESSION_TOKEN_KEY)
      }
    },
  },
})

export const { signIn, signUp, signOut, useSession } = authClient

export function getDashboardHome(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin"
  if (role === "seller") return "/dashboard/seller"
  return "/dashboard/user"
}
