"use client"

import type { ReactNode } from "react"
import { PlanProvider } from "@/entities/subscription"
import { useSession, type SessionUser } from "@/entities/session"
import { useTranslations } from "@/shared/i18n"
import { useIsClient } from "@/shared/lib"
import { AuthPanel } from "./auth-panel"

type AuthGuardProps = {
  children: (user: SessionUser) => ReactNode
}

/** Renders its children only for a signed-in user; otherwise the auth form. */
export function AuthGuard({ children }: AuthGuardProps) {
  const t = useTranslations()
  const isClient = useIsClient()
  const session = useSession()

  if (!isClient || session.isLoading) {
    return (
      <div className="grid min-h-svh place-items-center text-sm">
        {t.loadingSession}
      </div>
    )
  }

  if (!session.user) {
    return <AuthPanel onAuthenticated={session.refresh} />
  }

  return (
    <PlanProvider key={session.user.id} userId={session.user.id}>
      {children(session.user)}
    </PlanProvider>
  )
}
