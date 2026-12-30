"use client"

import { useState } from "react"
import { useInvalidateProjects, type ProjectSummary } from "@/entities/project"
import { useDeleteProject as useDeleteProjectMutation } from "@/shared/api"
import { useTranslations } from "@/shared/i18n"

type UseDeleteProjectOptions = {
  onDeleted?: (project: ProjectSummary) => void
  onMessage?: (message: string) => void
}

/** Deletes a project after the user confirms it. */
export function useDeleteProject({
  onDeleted,
  onMessage,
}: UseDeleteProjectOptions = {}) {
  const t = useTranslations()
  const invalidateProjects = useInvalidateProjects()
  const mutation = useDeleteProjectMutation()
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(
    null
  )

  async function deleteProject(project: ProjectSummary) {
    if (!window.confirm(t.projectDeleteConfirm(project.title))) {
      return
    }

    try {
      setDeletingProjectId(project.id)
      await mutation.mutateAsync({ projectId: project.id })
      await invalidateProjects()
      onDeleted?.(project)
      onMessage?.(t.projectDeletedMessage)
    } catch (error) {
      onMessage?.(
        error instanceof Error ? error.message : t.projectCouldNotDelete
      )
    } finally {
      setDeletingProjectId(null)
    }
  }

  return { deleteProject, deletingProjectId }
}
