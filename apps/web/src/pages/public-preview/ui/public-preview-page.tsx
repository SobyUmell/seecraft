"use client"

import { usePublicProjectQuery } from "@/entities/project"
import { useTranslations } from "@/shared/i18n"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { ProjectRenderer } from "@/widgets/published-page"

type PublicPreviewPageProps = {
  projectId: string
}

export function PublicPreviewPage({ projectId }: PublicPreviewPageProps) {
  const t = useTranslations()
  const projectQuery = usePublicProjectQuery(projectId)

  if (projectQuery.isLoading) {
    return (
      <div className="grid min-h-svh place-items-center text-sm">
        {t.previewLoading}
      </div>
    )
  }

  if (projectQuery.isError || !projectQuery.data?.data) {
    return (
      <div className="mx-auto grid min-h-svh max-w-2xl place-items-center p-4">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>{t.previewUnavailable}</CardTitle>
            <CardDescription>{t.previewUnavailableDescription}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <ProjectRenderer
      content={projectQuery.data.data.content as Record<string, unknown>}
      projectId={projectId}
    />
  )
}
