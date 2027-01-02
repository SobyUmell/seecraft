"use client"

import { useEffect } from "react"
import { updateProjectWorkspace } from "@/shared/api"
import { useInvalidateProjects } from "@/entities/project"
import { useRouter } from "next/navigation"
import { useProjectFeedbackQuery } from "@/entities/feedback"
import { AuthGuard } from "@/features/auth"
import { routes } from "@/shared/config"
import { useTranslations } from "@/shared/i18n"
import { IconButton } from "@/shared/ui"
import { Icons } from "@workspace/ui/icons"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { AppHeader } from "@/widgets/app-header"
import { FeedbackDashboard } from "@/widgets/feedback-dashboard"

type ProjectFeedbackPageProps = {
  projectId: string
}

export function ProjectFeedbackPage({ projectId }: ProjectFeedbackPageProps) {
  return (
    <AuthGuard>{() => <ProjectFeedback projectId={projectId} />}</AuthGuard>
  )
}

function ProjectFeedback({ projectId }: ProjectFeedbackPageProps) {
  const t = useTranslations()
  const router = useRouter()
  const feedbackQuery = useProjectFeedbackQuery(projectId)
  const project = feedbackQuery.data?.data

  const latest = project?.feedback[0]?.id
  const refresh = useInvalidateProjects()
  useEffect(() => {
    if (latest)
      void updateProjectWorkspace(projectId, { seenSubmissionId: latest })
        .then(() => refresh())
        .catch(() => {
          /* Keep the unread indicator until the next successful visit. */
        })
  }, [latest, projectId, refresh])
  return (
    <div className="sc-workspace min-h-svh">
      <AppHeader
        title={t.feedbackPageTitle}
        subtitle={project?.title ?? t.feedbackLoadingProject}
        actions={
          <IconButton
            size="icon"
            variant="outline"
            label={t.feedbackBackToEditor}
            tooltipSide="bottom"
            onClick={() => router.push(routes.projectEditor(projectId))}
          >
            <Icons.pencil className="size-3.5" />
          </IconButton>
        }
      />

      <main className="mx-auto max-w-7xl px-4 pb-10 sm:px-8">
        {feedbackQuery.isLoading ? (
          <div className="grid min-h-[320px] place-items-center text-sm">
            {t.feedbackLoading}
          </div>
        ) : null}

        {feedbackQuery.isError ? (
          <Card>
            <CardHeader>
              <CardTitle>{t.feedbackUnavailable}</CardTitle>
              <CardDescription>
                {feedbackQuery.error instanceof Error
                  ? feedbackQuery.error.message
                  : t.feedbackCouldNotLoad}
              </CardDescription>
            </CardHeader>
          </Card>
        ) : null}

        {project ? <FeedbackDashboard feedback={project.feedback} /> : null}
      </main>
    </div>
  )
}
