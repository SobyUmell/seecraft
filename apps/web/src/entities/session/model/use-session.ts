"use client"

import { useState } from "react"
import { getGetMeQueryKey, useGetMe } from "@/src/shared/api/generated/seecraft"
import { getAccessToken } from "@/src/shared/lib/token-storage"

export function useSession() {
  const [token, setToken] = useState<string | null>(() => getAccessToken())

  const meQuery = useGetMe({
    query: {
      queryKey: getGetMeQueryKey(),
      enabled: Boolean(token),
      retry: false,
    },
  })

  return {
    token,
    user: meQuery.data?.data,
    isLoading: meQuery.isLoading,
    isAuthenticated: Boolean(token && meQuery.data?.data),
    refetch: meQuery.refetch,
    refresh: () => setToken(getAccessToken()),
  }
}
