"use client"

import { useSession } from "@/src/entities/session/model/use-session"
import { AuthPanel } from "@/src/features/auth/ui/auth-panel"
import { authClient } from "@/src/shared/lib/auth-client"
import { useIsClient } from "@/src/shared/lib/use-is-client"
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

  if (session.isLoading) {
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
        }}
      />
    )
  }

  return (
    <EditorShell
      projectId={projectId}
      displayName={session.user.displayName}
      onSignOut={() => {
        void authClient.signOut().then(() => {
          session.refresh()
        })
      }}
    />
  )
}
