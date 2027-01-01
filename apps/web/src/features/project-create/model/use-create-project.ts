"use client"

import { useRouter } from "next/navigation"
import {
  createDefaultEditorContent,
  useInvalidateProjects,
} from "@/entities/project"
import {
  type TemplateInput,
  useCreateProject as useCreateProjectMutation,
} from "@/shared/api"
import { routes } from "@/shared/config"
import { useTranslations } from "@/shared/i18n"

/** Creates a project with localized starter content and opens it. */
export function useCreateProject() {
  const t = useTranslations()
  const router = useRouter()
  const invalidateProjects = useInvalidateProjects()
  const mutation = useCreateProjectMutation()

  async function createProject(
    existingProjectCount: number,
    template?: Pick<TemplateInput, "title" | "content">
  ) {
    const response = await mutation.mutateAsync({
      data: {
        title:
          template && template.title.trim().length >= 2
            ? template.title.slice(0, 120)
            : t.projectUntitled(existingProjectCount + 1),
        content:
          template?.content ??
          createDefaultEditorContent({
            heroText: t.defaultHeroText,
            ctaText: t.defaultCtaText,
          }),
      },
    })

    await invalidateProjects()
    router.push(routes.projectEditor(response.data.id))
  }

  return { createProject, isCreating: mutation.isPending }
}
