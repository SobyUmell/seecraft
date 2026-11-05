"use client"

import { toast } from "sonner"
import { useInvalidateProjects, type Project } from "@/entities/project"
import { usePublishProject } from "@/shared/api"
import { getAbsoluteUrl, routes } from "@/shared/config"
import { useTranslations } from "@/shared/i18n"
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
        <Icons.sparkles className="size-3.5" />
        {project.isPublished ? t.projectLive : t.projectPublish}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          window.open(publicUrl(), "_blank", "noopener,noreferrer")
        }
        disabled={!project.isPublished}
      >
        <Icons.eye className="size-3.5" />
        {t.open}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          void copyPublicLink()
        }}
        disabled={!project.isPublished}
      >
        <Icons.copy className="size-3.5" />
        {t.projectCopyLink}
      </Button>
    </>
  )
}
