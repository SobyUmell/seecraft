"use client"

import { useSession } from "@/entities/session"
import { authClient } from "@/shared/api"
import { useTranslations } from "@/shared/i18n"
import { IconButton } from "@/shared/ui"
import { Icons } from "@workspace/ui/icons"

export function SignOutButton() {
  const t = useTranslations()
  const session = useSession()

  return (
    <IconButton
      size="icon"
      variant="outline"
      label={t.signOut}
      tooltipSide="bottom"
      onClick={() => {
        void authClient.signOut().then(session.refresh)
      }}
    >
      <Icons.logOut className="size-3.5" />
    </IconButton>
  )
}
