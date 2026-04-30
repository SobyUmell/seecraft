"use client"

import { useSession } from "@/src/entities/session/model/use-session"
import { AuthPanel } from "@/src/features/auth/ui/auth-panel"
import { useIsClient } from "@/src/shared/lib/use-is-client"
import { clearAccessToken } from "@/src/shared/lib/token-storage"
import { EditorShell } from "@/src/widgets/editor/ui/editor-shell"

type EditorPageProps = {
  projectId?: string | null
}

export function EditorPage({ projectId = null }: EditorPageProps) {
  const isClient = useIsClient()
  const session = useSession()

  if (!isClient) {
    return (
      <div className="grid min-h-svh place-items-center text-sm">
        Loading session...
      </div>
    )
  }

  if (session.token && session.isLoading) {
    return (
      <div className="grid min-h-svh place-items-center text-sm">
        Loading session...
      </div>
    )
  }

  if (!session.isAuthenticated || !session.user) {
    return (
      <AuthPanel
        onAuthenticated={() => {
          session.refresh()
          void session.refetch()
        }}
      />
    )
  }

  return (
    <EditorShell
      projectId={projectId}
      displayName={session.user.displayName}
      onSignOut={() => {
        clearAccessToken()
        session.refresh()
      }}
    />
  )
}
