"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { useEffect, useState, type PropsWithChildren } from "react"

export function QueryProvider({ children }: PropsWithChildren) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  useEffect(() => {
    const originalError = console.error

    console.error = (...args: unknown[]) => {
      const [firstArg] = args

      if (
        typeof firstArg === "string" &&
        firstArg.includes("Accessing element.ref was removed in React 19")
      ) {
        return
      }

      originalError(...args)
    }

    return () => {
      console.error = originalError
    }
  }, [])

  return (
    <QueryClientProvider client={client}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
