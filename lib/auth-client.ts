import { jwtClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

const SESSION_TOKEN_KEY = "bechedaw_session_token"

function consumeOAuthHashToken(): void {
  if (typeof window === "undefined") return
  const hash = window.location.hash
  if (!hash || !hash.includes("auth_token=")) return

  const params = new URLSearchParams(hash.slice(1))
  const authToken = params.get("auth_token")
  if (authToken) {
    window.localStorage.setItem(SESSION_TOKEN_KEY, authToken)
  }

  params.delete("auth_token")
  const remainingHash = params.toString()
  const cleanUrl = `${window.location.pathname}${window.location.search}${remainingHash ? `#${remainingHash}` : ""}`
  window.history.replaceState(null, "", cleanUrl)
}

consumeOAuthHashToken()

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
        consumeOAuthHashToken()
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
