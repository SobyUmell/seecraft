"use client"

import { authClient } from "@/src/shared/lib/auth-client"

type SessionUser = {
  id: string
  email: string
  displayName: string
}

type SessionState = {
  user: SessionUser | null
  isLoading: boolean
  isAuthenticated: boolean
  refetch: () => Promise<void>
  refresh: () => void
}

export function useSession(): SessionState {
  const session = authClient.useSession()
  const user = session.data?.user

  return {
    user: user
      ? {
          id: user.id,
          email: user.email,
          displayName: user.name,
        }
      : null,
    isLoading: session.isPending,
    isAuthenticated: Boolean(user),
    refetch: () => session.refetch(),
    refresh: () => {
      void session.refetch()
    },
  }
}
