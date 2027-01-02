"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { LibraryGrid } from "@/features/templates"
import {
  useProjectsQuery,
  createWorkspaceDraft,
  type EditorProjectContent,
  type ProjectSummary,
} from "@/entities/project"
import { AuthGuard } from "@/features/auth"
import { useCreateProject } from "@/features/project-create"
import { useDeleteProject } from "@/features/project-delete"
import { EditProjectDialog } from "@/features/project-edit"
import { routes } from "@/shared/config"
import { useTranslations } from "@/shared/i18n"
import { Button } from "@workspace/ui/components/button"
import { Icons } from "@workspace/ui/icons"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@workspace/ui/components/dialog"
import { ProjectsTable } from "@/widgets/projects-table"
import { WorkspaceNav, type View } from "./workspace-nav"
import { Starters } from "./starters"

export function ProjectsPage() {
  return <AuthGuard>{() => <ProjectsDashboard />}</AuthGuard>
}
function ProjectsDashboard() {
  const t = useTranslations()
  const router = useRouter()
  const [view, setView] = useState<View>("projects")
  const [library, setLibrary] = useState<"page" | "section" | null>(null)
  const [editingProject, setEditingProject] = useState<ProjectSummary | null>(
    null
  )
  const query = useProjectsQuery()
  const projects = query.data?.data.projects ?? []
  const favorites = projects.filter((p) => p.favorite)
  const feedback = projects
    .filter((p) => p.feedbackCount)
    .sort((a, b) => Number(b.unread) - Number(a.unread))
  const shown =
    view === "favorites" ? favorites : view === "feedback" ? feedback : projects
  const { createProject, isCreating } = useCreateProject()
  const { deleteProject, deletingProjectId } = useDeleteProject({
    onMessage: (message) => toast(message),
  })
  function create(item?: Parameters<typeof createProject>[1]) {
    if (isCreating) return
    void createProject(projects.length, item).catch(() =>
      toast.error(t.projectCouldNotSave)
    )
  }
  function open(id: string) {
    router.push(routes.projectEditor(id))
  }
  const latest = projects[0]
  return (
    <div className="sc-workspace min-h-svh md:flex">
      <WorkspaceNav
        active={view}
        onView={setView}
        onLibrary={setLibrary}
        count={projects.length}
        stars={favorites.length}
        unread={feedback.filter((p) => p.unread).length}
      />
      <main className="mx-auto w-full max-w-[1440px] min-w-0 px-4 py-6 sm:px-7 lg:px-10 lg:py-9">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {view === "favorites"
                ? t.favorites
                : view === "feedback"
                  ? t.feedback
                  : t.projectsTitle}
            </h1>
            {latest && view === "projects" && (
              <button
                onClick={() => open(latest.id)}
                className="mt-2 flex max-w-full items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
              >
                <Icons.pencil className="size-3.5 shrink-0" />
                {t.resumeProject}
                <span className="max-w-[35vw] truncate font-semibold text-primary">
                  {latest.title}
                </span>
                <Icons.arrowRight className="size-3.5 shrink-0" />
              </button>
            )}
          </div>
          <Button
            disabled={!query.isSuccess || isCreating}
            size="lg"
            onClick={() => create()}
          >
            <Icons.plus />
            {isCreating
              ? t.projectCreating
              : projects.length
                ? t.projectNew
                : t.projectCreateFirst}
          </Button>
        </header>
        {query.isLoading ? (
          <p role="status">{t.projectsLoading}</p>
        ) : query.isError ? (
          <div role="alert">
            {t.projectsLoadFailedDescription}{" "}
            <Button onClick={() => void query.refetch()}>{t.retry}</Button>
          </div>
        ) : (
          <>
            {view === "projects" && (
              <Starters
                onBrowse={() => setLibrary("page")}
                busy={isCreating}
                onCreate={(item) =>
                  create(
                    item ?? {
                      title: t.projectUntitled(projects.length + 1),
                      content: createWorkspaceDraft(),
                    }
                  )
                }
              />
            )}
            {shown.length ? (
              <ProjectsTable
                key={view}
                projects={shown}
                heading={view === "projects" ? t.allProjects : t.projectsTitle}
                feedbackMode={view === "feedback"}
                onOpenProject={open}
                onOpenFeedback={(id) => router.push(routes.projectFeedback(id))}
                onEditProject={setEditingProject}
                onDeleteProject={(p) => void deleteProject(p)}
                deletingProjectId={deletingProjectId}
              />
            ) : (
              <div className="grid justify-items-center gap-3 rounded-xl border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
                {view === "favorites" ? (
                  <Icons.star />
                ) : view === "feedback" ? (
                  <Icons.messageSquareText />
                ) : (
                  <Icons.projects />
                )}
                {view === "favorites"
                  ? t.noFavorites
                  : view === "feedback"
                    ? t.feedbackNone
                    : t.projectsEmptyDescription}
                {view !== "projects" && (
                  <Button variant="outline" onClick={() => setView("projects")}>
                    {t.allProjects}
                  </Button>
                )}
              </div>
            )}
          </>
        )}
        <EditProjectDialog
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onUpdated={() => toast.success(t.projectUpdatedMessage)}
        />
        <Dialog
          open={!!library}
          onOpenChange={(value) => {
            if (!value) setLibrary(null)
          }}
        >
          <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>
                {library === "section" ? t.sectionLibrary : t.templateGallery}
              </DialogTitle>
              <DialogDescription>
                {library === "section" ? t.sectionStartHint : t.templateHint}
              </DialogDescription>
            </DialogHeader>
            {library && (
              <LibraryGrid
                kind={library}
                busy={isCreating}
                onChoose={(item) => {
                  if (library === "page") return create(item)
                  try {
                    create({
                      title: item.title,
                      content: createWorkspaceDraft(
                        item.content as EditorProjectContent
                      ),
                    })
                  } catch {
                    toast.error(t.templateError)
                  }
                }}
              />
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
