"use client"

import { toast } from "sonner"
import { useInvalidateProjects, type Project } from "@/entities/project"
import { useUpdateProject } from "@/shared/api"
import { useTranslations } from "@/shared/i18n"

/** Saves new page content while keeping the project's title and description. */
export function useSaveProjectContent(project: Project | null) {
  const t = useTranslations()
  const invalidateProjects = useInvalidateProjects()
  const mutation = useUpdateProject()

  async function saveContent(content: Record<string, unknown>) {
    if (!project) {
      return
    }

    try {
      await mutation.mutateAsync({
        projectId: project.id,
        data: {
          title: project.title,
          description: project.description ?? undefined,
          content,
        },
      })
      await invalidateProjects(project.id)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t.projectCouldNotSave
      )
    }
  }

  return { saveContent, isSaving: mutation.isPending }
}
