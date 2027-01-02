"use client"

import { toast } from "sonner"
import { useInvalidateProjects, type Project } from "@/entities/project"
import { usePublishProject } from "@/shared/api"
import { getAbsoluteUrl, routes } from "@/shared/config"
import { useTranslations } from "@/shared/i18n"
import { IconButton } from "@/shared/ui"
import { Button } from "@workspace/ui/components/button"
import { Icons } from "@workspace/ui/icons"

type PublishControlsProps = {
  project: Project
  onMessage?: (message: string) => void
}

/** Publish toggle plus "open" and "copy link" actions for the public page. */
export function PublishControls({ project, onMessage }: PublishControlsProps) {
  const t = useTranslations()
  const invalidateProjects = useInvalidateProjects()
  const mutation = usePublishProject()
  const publicUrl = () => getAbsoluteUrl(routes.publicPreview(project.id))

  async function togglePublish() {
    const nextIsPublished = !project.isPublished

    try {
      await mutation.mutateAsync({
        projectId: project.id,
        data: { isPublished: nextIsPublished },
      })
      await invalidateProjects(project.id)
      onMessage?.(
        nextIsPublished
          ? t.projectPublishedMessage
          : t.projectUnpublishedMessage
      )
    } catch (error) {
      onMessage?.(
        error instanceof Error ? error.message : t.projectPublishActionFailed
      )
    }
  }

  async function copyPublicLink() {
    try {
      await window.navigator.clipboard.writeText(publicUrl())
      toast.success(t.previewLinkCopied)
    } catch {
      toast.error(t.previewLinkCopyFailed)
    }
  }

  return (
    <>
      <Button
        variant={project.isPublished ? "default" : "outline"}
        size="sm"
        onClick={() => {
          void togglePublish()
        }}
        disabled={mutation.isPending}
      >
        <Icons.sparkles className="hidden size-3.5 sm:block" />
        <span>{project.isPublished ? t.projectLive : t.projectPublish}</span>
      </Button>
      <IconButton
        variant="outline"
        label={t.open}
        tooltipSide="bottom"
        onClick={() =>
          window.open(publicUrl(), "_blank", "noopener,noreferrer")
        }
        disabled={!project.isPublished}
      >
        <Icons.externalLink className="size-3.5" />
      </IconButton>
      <IconButton
        variant="outline"
        label={t.projectCopyLink}
        tooltipSide="bottom"
        onClick={() => {
          void copyPublicLink()
        }}
        disabled={!project.isPublished}
      >
        <Icons.link className="size-3.5" />
      </IconButton>
    </>
  )
}
