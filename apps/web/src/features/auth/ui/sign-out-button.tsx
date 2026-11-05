"use client"

import { useSession } from "@/entities/session"
import { authClient } from "@/shared/api"
import { useTranslations } from "@/shared/i18n"
import { Button } from "@workspace/ui/components/button"
import { Icons } from "@workspace/ui/icons"

export function SignOutButton() {
  const t = useTranslations()
  const session = useSession()

  return (
    <Button
      variant="outline"
      onClick={() => {
        void authClient.signOut().then(session.refresh)
      }}
    >
      <Icons.userRound className="size-3.5" />
      {t.signOut}
    </Button>
  )
}
