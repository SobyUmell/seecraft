"use client"
import { toast } from "sonner"
import { type ProjectSummary, useInvalidateProjects } from "@/entities/project"
import { useUpdateProjectWorkspace } from "@/shared/api"
import { useTranslations } from "@/shared/i18n"
import { Icons } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu as Menu } from "@workspace/ui/components/dropdown-menu"

export function Favorite({ project }: { project: ProjectSummary }) {
  const t = useTranslations()
  const refresh = useInvalidateProjects()
  const mutation = useUpdateProjectWorkspace({
    mutation: {
      onSuccess: () => refresh(),
      onError: () => toast.error(t.projectCouldNotUpdate),
    },
  })
  const label = project.favorite ? t.removeFavorite : t.addFavorite
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label + " · " + project.title}
      title={label}
      aria-pressed={project.favorite}
      disabled={mutation.isPending}
      onClick={() =>
        mutation.mutate({
          projectId: project.id,
          data: { favorite: !project.favorite },
        })
      }
    >
      <Icons.star
        className={
          project.favorite
            ? "fill-primary text-primary"
            : "text-muted-foreground"
        }
      />
    </Button>
  )
}

export function ProjectActions({
  project,
  edit,
  remove,
  feedback,
  deleting,
}: {
  project: ProjectSummary
  edit: () => void
  remove: () => void
  feedback: () => void
  deleting: boolean
}) {
  const t = useTranslations()
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <Button
        size="sm"
        variant="ghost"
        aria-label={t.feedback + " · " + project.title}
        title={project.unread ? t.unreadFeedback : t.feedback}
        onClick={feedback}
        className="relative px-1 text-xs text-muted-foreground tabular-nums"
      >
        <Icons.messageSquareText />
        {project.feedbackCount}
        {project.unread && (
          <span className="absolute -top-0.5 right-0 size-2 rounded-full bg-primary" />
        )}
      </Button>
      <Menu.Root>
        <Menu.Trigger asChild>
          <Button
            disabled={deleting}
            variant="ghost"
            size="icon-sm"
            aria-label={t.projectActions + " · " + project.title}
          >
            <Icons.more />
          </Button>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content
            align="end"
            sideOffset={4}
            className="z-50 grid min-w-40 gap-0.5 rounded-lg border bg-popover p-1 text-sm shadow-lg [&_[role=menuitem]]:flex [&_[role=menuitem]]:cursor-pointer [&_[role=menuitem]]:items-center [&_[role=menuitem]]:gap-2 [&_[role=menuitem]]:rounded-md [&_[role=menuitem]]:p-2 [&_[role=menuitem]]:outline-none [&_[role=menuitem]:focus]:bg-muted [&_svg]:size-4"
          >
            <Menu.Item onSelect={edit}>
              <Icons.pencil />
              {t.edit}
            </Menu.Item>
            <Menu.Item onSelect={feedback}>
              <Icons.messageSquareText />
              {t.feedback}
            </Menu.Item>
            <Menu.Separator className="my-1 border-t" />
            <Menu.Item className="text-destructive" onSelect={remove}>
              <Icons.trash2 />
              {t.delete}
            </Menu.Item>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    </div>
  )
}
