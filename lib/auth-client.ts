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
