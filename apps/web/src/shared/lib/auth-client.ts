import { createAuthClient } from "better-auth/react"
import { env } from "../config/env"

type AuthClient = ReturnType<typeof createAuthClient>

export const authClient: AuthClient = createAuthClient({
  baseURL: env.apiUrl,
  fetchOptions: {
    credentials: "include",
  },
})
