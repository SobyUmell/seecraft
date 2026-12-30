"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { useProjectsQuery, type ProjectSummary } from "@/entities/project"
import { AuthGuard } from "@/features/auth"
import { useCreateProject } from "@/features/project-create"
import { useDeleteProject } from "@/features/project-delete"
import { EditProjectDialog } from "@/features/project-edit"
import { routes } from "@/shared/config"
import { useTranslations } from "@/shared/i18n"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { AppHeader } from "@/widgets/app-header"
import { ProjectsTable } from "@/widgets/projects-table"

export function ProjectsPage() {
  return <AuthGuard>{() => <ProjectsDashboard />}</AuthGuard>
}

function ProjectsDashboard() {
  const t = useTranslations()
  const router = useRouter()
  const [actionMessage, setActionMessage] = useState<string | null>(null)
  const [editingProject, setEditingProject] = useState<ProjectSummary | null>(
    null
  )
  const projectsQuery = useProjectsQuery()
  const projects = projectsQuery.data?.data.projects ?? []
  const { createProject, isCreating } = useCreateProject()
  const { deleteProject, deletingProjectId } = useDeleteProject({
    onMessage: setActionMessage,
  })

  return (
    <div className="min-h-svh bg-background p-4 sm:p-6">
      <AppHeader />

      {actionMessage ? (
        <p className="mb-3 text-sm text-muted-foreground">{actionMessage}</p>
      ) : null}

      {projectsQuery.isLoading ? (
        <Card>
          <CardHeader>
            <CardTitle>{t.projectsLoading}</CardTitle>
            <CardDescription>{t.projectsLoadingDescription}</CardDescription>
          </CardHeader>
        </Card>
      ) : projectsQuery.isError ? (
        <Card>
          <CardHeader>
            <CardTitle>{t.projectsLoadFailed}</CardTitle>
            <CardDescription>{t.projectsLoadFailedDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => {
                void projectsQuery.refetch()
              }}
            >
              {t.retry}
            </Button>
          </CardContent>
        </Card>
      ) : projects.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>{t.projectsEmptyTitle}</CardTitle>
            <CardDescription>{t.projectsEmptyDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => {
                void createProject(projects.length)
              }}
              disabled={isCreating}
            >
              {isCreating ? t.projectCreating : t.projectCreateFirst}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <ProjectsTable
            projects={projects}
            onCreateProject={() => {
              void createProject(projects.length)
            }}
            onOpenProject={(projectId) =>
              router.push(routes.projectEditor(projectId))
            }
            onOpenFeedback={(projectId) =>
              router.push(routes.projectFeedback(projectId))
            }
            onEditProject={setEditingProject}
            onDeleteProject={(project) => {
              void deleteProject(project)
            }}
            isCreating={isCreating}
            deletingProjectId={deletingProjectId}
          />
          <EditProjectDialog
            project={editingProject}
            onClose={() => setEditingProject(null)}
            onUpdated={() => setActionMessage(t.projectUpdatedMessage)}
          />
        </>
      )}
    </div>
  )
}
