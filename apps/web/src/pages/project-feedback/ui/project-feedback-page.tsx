"use client"

import { useRouter } from "next/navigation"
import { useProjectFeedbackQuery } from "@/entities/feedback"
import { AuthGuard } from "@/features/auth"
import { routes } from "@/shared/config"
import { useTranslations } from "@/shared/i18n"
import { Button } from "@workspace/ui/components/button"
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

  return (
    <div className="min-h-svh bg-background p-4 sm:p-6">
      <AppHeader
        title={t.feedbackPageTitle}
        subtitle={project?.title ?? t.feedbackLoadingProject}
        actions={
          <Button
            variant="outline"
            onClick={() => router.push(routes.projectEditor(projectId))}
          >
            {t.feedbackBackToEditor}
          </Button>
        }
      />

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
    </div>
  )
}
