import Link from "next/link"
import type { ReactNode } from "react"
import { SignOutButton } from "@/features/auth"
import { routes } from "@/shared/config"
import { Icons } from "@workspace/ui/icons"
import { cn } from "@workspace/ui/lib/utils"

type AppHeaderProps = {
  /** Float above a full-screen workspace instead of sitting in the page flow. */
  floating?: boolean
  /** Page heading shown next to the logo. */
  title?: string
  subtitle?: string
  /** Page-specific actions, rendered before the sign-out button. */
  actions?: ReactNode
}

export function AppHeader({
  floating = false,
  title,
  subtitle,
  actions,
}: AppHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border px-4 py-3",
        floating
          ? "fixed top-4 right-4 left-4 z-40 bg-card/95 shadow-lg backdrop-blur"
          : "mb-4 bg-card"
      )}
    >
      <div className="flex items-center gap-3">
        <Link
          href={routes.home()}
          className="inline-flex items-center gap-2 font-bold"
        >
          <Icons.seeCraft className="h-7 w-5" title="SeeCraft" />
          {title ? null : <span>SeeCraft</span>}
        </Link>
        {title ? (
          <div>
            <h1 className="text-lg font-semibold">{title}</h1>
            {subtitle ? (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        {actions}
        <SignOutButton />
      </div>
    </header>
  )
}
