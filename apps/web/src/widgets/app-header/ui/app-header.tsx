import Link from "next/link"
import type { ReactNode } from "react"
import { SignOutButton } from "@/features/auth"
import { routes } from "@/shared/config"
import { Icons } from "@workspace/ui/icons"
import { cn } from "@workspace/ui/lib/utils"

type AppHeaderProps = {
  /** Use the compact editor toolbar layout. */
  compact?: boolean
  /** Page heading shown next to the logo. */
  title?: string
  subtitle?: string
  /** Page-specific actions, rendered before the sign-out button. */
  actions?: ReactNode
}

export function AppHeader({
  compact = false,
  title,
  subtitle,
  actions,
}: AppHeaderProps) {
  return (
    <header
      className={cn(
        "flex items-center justify-between gap-2 border-border bg-card",
        compact
          ? "shrink-0 border-b px-3 max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-y-0 max-md:pt-1 sm:px-5 md:h-14"
          : "mb-7 border-b px-5 py-4 sm:px-8"
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href={routes.home()}
          className="inline-flex shrink-0 items-center gap-2 text-lg font-extrabold tracking-tight"
        >
          <Icons.seeCraft className="h-7 w-6" title="SeeCraft" />
          {title ? null : <span>SeeCraft</span>}
        </Link>
        {title ? (
          <div className="min-w-0 border-l pl-3">
            <h1 className="truncate text-sm font-semibold">{title}</h1>
            {subtitle ? (
              <p className="truncate text-xs text-muted-foreground">
                {subtitle}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
      <div
        className={cn(
          "flex min-w-0 items-center gap-1 py-1 sm:gap-2",
          compact && "max-md:contents"
        )}
      >
        <div
          className={cn(
            "flex items-center gap-1 sm:gap-2",
            compact &&
              "min-w-0 overflow-x-auto py-1 max-md:col-span-2 max-md:row-start-2 max-md:justify-evenly"
          )}
        >
          {actions}
        </div>
        <SignOutButton />
      </div>
    </header>
  )
}
