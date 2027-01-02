"use client"

import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import {
  normalizeExistingEditorProjectContent,
  useProjectQuery,
} from "@/entities/project"
import { AuthGuard } from "@/features/auth"
import { PublishControls } from "@/features/project-publish"
import { useSaveProjectContent } from "@/features/project-save"
import { routes } from "@/shared/config"
import { useTranslations } from "@/shared/i18n"
import { IconButton } from "@/shared/ui"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Icons } from "@workspace/ui/icons"
import { AppHeader } from "@/widgets/app-header"
import { PageEditor } from "@/widgets/page-editor"

const editorToolbarId = "editor-navbar-actions"

type ProjectEditorPageProps = {
  projectId: string
}

export function ProjectEditorPage({ projectId }: ProjectEditorPageProps) {
  return <AuthGuard>{() => <ProjectEditor projectId={projectId} />}</AuthGuard>
}

function StatusCard({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
    </Card>
  )
}

function ProjectEditor({ projectId }: ProjectEditorPageProps) {
  const t = useTranslations()
  const router = useRouter()
  const [actionMessage, setActionMessage] = useState<string | null>(null)
  const projectQuery = useProjectQuery(projectId)
  const project = projectQuery.data?.data ?? null
  const content = useMemo(
    () =>
      project
        ? normalizeExistingEditorProjectContent(
            project.content as Record<string, unknown>
          )
        : null,
    [project]
  )
  const { saveContent, isSaving } = useSaveProjectContent(project)

  return (
    <div className="sc-workspace flex h-svh flex-col overflow-hidden">
      <AppHeader
        compact
        title={project?.title}
        actions={
          <>
            <div
              id={editorToolbarId}
              className="flex shrink-0 items-center gap-1 sm:gap-2"
            />
            {project ? (
              <>
                <PublishControls
                  project={project}
                  onMessage={setActionMessage}
                />
                <IconButton
                  variant="outline"
                  label={t.feedback}
                  tooltipSide="bottom"
                  onClick={() => router.push(routes.projectFeedback(projectId))}
                >
                  <Icons.messageSquareText className="size-3.5" />
                </IconButton>
              </>
            ) : null}
          </>
        }
      />

      {actionMessage ? (
        <p
          role="status"
          className="pointer-events-none fixed bottom-5 left-16 z-40 max-w-[65vw] rounded-lg border bg-card px-3 py-2 text-sm shadow-sm"
        >
          {actionMessage}
        </p>
      ) : null}

      <div className="relative min-h-0 flex-1">
        {projectQuery.isError ? (
          <StatusCard
            title={t.projectUnavailable}
            description={t.projectUnavailableDescription}
          />
        ) : !project ? (
          <StatusCard
            title={t.projectLoading}
            description={t.projectLoadingDescription}
          />
        ) : !content ? (
          <StatusCard
            title={t.projectContentUnavailable}
            description={t.projectContentUnavailableDescription}
          />
        ) : (
          <PageEditor
            key={projectId}
            projectId={projectId}
            initialContent={content}
            canSave
            isSaving={isSaving}
            onSave={(nextContent) => {
              void saveContent(nextContent)
            }}
            toolbarPortalId={editorToolbarId}
          />
        )}
      </div>
    </div>
  )
}
