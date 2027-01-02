"use client"

import { useState } from "react"
import { useSession } from "@/entities/session"
import { usePlan } from "@/entities/subscription"
import { SignOutButton } from "@/features/auth"
import { useTranslations } from "@/shared/i18n"
import { Icons } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

export type View = "projects" | "favorites" | "feedback"
type Props = {
  active: View
  onView: (view: View) => void
  onLibrary: (kind: "section" | "page") => void
  count: number
  stars: number
  unread: number
}

export function WorkspaceNav({
  active,
  onView,
  onLibrary,
  count,
  stars,
  unread,
}: Props) {
  const t = useTranslations()
  const { pro, show } = usePlan()
  const { user } = useSession()
  const [compact, setCompact] = useState(false)
  function item(
    Icon: typeof Icons.star,
    label: string,
    click: () => void,
    selected = false,
    total?: number
  ) {
    return (
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-current={selected ? "page" : undefined}
        onClick={click}
        className={cn(
          "relative flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 max-md:flex-col max-md:gap-1 max-md:px-0 max-md:text-[11px] max-md:tracking-tight md:w-full",
          selected
            ? "bg-accent font-bold text-primary hover:bg-accent"
            : "text-muted-foreground",
          compact && "md:justify-center"
        )}
      >
        <Icon className="size-[18px] shrink-0" />
        <span className={compact ? "md:hidden" : ""}>{label}</span>
        {total !== undefined && (
          <span
            className={cn(
              "ml-auto text-xs tabular-nums max-md:hidden",
              compact && "md:hidden"
            )}
          >
            {total}
          </span>
        )}
        {label === t.feedback && unread > 0 && (
          <span
            aria-label={t.unreadFeedback}
            className="size-2 rounded-full bg-primary max-md:absolute max-md:top-2 max-md:right-1/4"
          />
        )}
      </button>
    )
  }
  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col border-b bg-card md:sticky md:top-0 md:h-svh md:border-r md:border-b-0",
        compact ? "md:w-[76px]" : "md:w-60"
      )}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-4 md:py-6">
        <button
          className={cn(
            "flex items-center gap-2 text-lg font-extrabold tracking-tight",
            compact && "md:hidden"
          )}
          onClick={() => onView("projects")}
        >
          <Icons.seeCraft className="h-7 w-6" />
          SeeCraft
        </button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t.toggleSidebar}
          aria-expanded={!compact}
          onClick={() => setCompact(!compact)}
          className="hidden text-muted-foreground md:inline-flex"
        >
          <Icons.panelLeft />
        </Button>
        <div className="flex gap-2 md:hidden">
          <Button variant="secondary" onClick={show}>
            <Icons.sparkles />
            Pro
          </Button>
          <SignOutButton />
        </div>
      </div>
      <nav className="grid grid-cols-5 gap-0.5 px-1 pb-2 md:flex md:flex-col md:gap-1 md:overflow-auto md:px-3 md:pb-3">
        <p
          className={cn(
            "hidden px-3 pt-3 pb-2 text-xs font-semibold text-muted-foreground",
            !compact && "md:block"
          )}
        >
          {t.workspace}
        </p>
        {item(
          Icons.projects,
          t.projectsTitle,
          () => onView("projects"),
          active === "projects",
          count
        )}
        {item(
          Icons.star,
          t.favorites,
          () => onView("favorites"),
          active === "favorites",
          stars
        )}
        {item(
          Icons.messageSquareText,
          t.feedback,
          () => onView("feedback"),
          active === "feedback"
        )}
        <div className="mx-3 my-4 hidden border-t md:block" />
        <p
          className={cn(
            "hidden px-3 pb-2 text-xs font-semibold text-muted-foreground",
            !compact && "md:block"
          )}
        >
          {t.dashboardLibrary}
        </p>
        {item(Icons.layoutTemplate, t.templateGallery, () => onLibrary("page"))}
        {item(Icons.layers, t.sectionLibrary, () => onLibrary("section"))}
      </nav>
      <div className="mt-auto hidden px-3 py-4 md:block">
        <Button
          title="SeeCraft Pro"
          aria-label="SeeCraft Pro"
          variant="secondary"
          className="w-full"
          onClick={show}
        >
          <Icons.sparkles />
          {!compact && (pro ? "SeeCraft Pro" : t.proUpgrade)}
        </Button>
      </div>
      <div
        className={cn(
          "hidden items-center gap-2 border-t p-4 md:flex",
          compact && "justify-center"
        )}
      >
        {!compact && (
          <>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary font-bold text-primary">
              {user?.displayName?.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {user?.displayName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>
          </>
        )}
        <SignOutButton />
      </div>
    </aside>
  )
}
