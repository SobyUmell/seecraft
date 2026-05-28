"use client"

import { Editor } from "@craftjs/core"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import {
  getGetProjectByIdQueryKey,
  getGetProjectsQueryKey,
  useCreateProject,
  useGetProjectById,
  useGetProjects,
  usePublishProject,
  useUpdateProject,
} from "@/src/shared/api/generated/seecraft"
import { defaultEditorContent } from "@/src/entities/project/model/default-content"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Icons } from "@workspace/ui/icons"
import { ButtonBlock, Canvas, InputBlock, TextBlock } from "./craft-nodes"
import { EditorCanvas } from "./editor-canvas"
import { EditorNodeCommandScope } from "./editor-node-command-menu"
import {
  pageToolboxEditorId,
  ToolboxEditorProvider,
} from "../model/toolbox-editor-context"
import {
  getCraftEditorState,
  type CraftEditorQuery,
  type CraftEditorState,
} from "../model/craft-editor-state"
import { ProjectPreview } from "./project-preview"
import { ProjectsSidebar } from "./projects-sidebar"
import { Toolbox } from "./toolbox"
import { ToolboxEditorRegistration } from "./toolbox-editor-registration"
import {
  clampCanvasWidth,
  defaultEditorCanvasWidth,
  getViewportPresetWidth,
  resolveViewportFromWidth,
  type EditorViewport,
} from "./editor-responsive"
import { EditorViewportProvider } from "./editor-viewport-context"

type EditorShellProps = {
  projectId?: string | null
  displayName: string
  onSignOut: () => void
}

type EditorWorkspaceProps = {
  projectId: string | null
  initialContent: Record<string, unknown> | null
  canSave: boolean
  onSave: (content: Record<string, unknown>) => void
  onPreview: (content: Record<string, unknown>) => void
  isSaving: boolean
  canvasWidth: number
  onCanvasWidthChange: (width: number) => void
  viewport: EditorViewport
  onViewportChange: (viewport: EditorViewport) => void
}

function EditorWorkspace({
  projectId,
  initialContent,
  canSave,
  onSave,
  onPreview,
  isSaving,
  canvasWidth,
  onCanvasWidthChange,
  viewport,
  onViewportChange,
}: EditorWorkspaceProps) {
  const craftCanvasStateUpdateRef = useRef<number | null>(null)
  const [craftCanvasState, setCraftCanvasState] = useState<CraftEditorState>({
    nodes: {},
  })
  const handleNodesChange = useCallback((query: CraftEditorQuery) => {
    const nextState = getCraftEditorState(query)

    if (typeof window === "undefined") {
      setCraftCanvasState(nextState)
      return
    }

    if (craftCanvasStateUpdateRef.current !== null) {
      window.clearTimeout(craftCanvasStateUpdateRef.current)
    }

    craftCanvasStateUpdateRef.current = window.setTimeout(() => {
      craftCanvasStateUpdateRef.current = null
      setCraftCanvasState(nextState)
    }, 0)
  }, [])

  useEffect(() => {
    return () => {
      if (craftCanvasStateUpdateRef.current !== null) {
        window.clearTimeout(craftCanvasStateUpdateRef.current)
      }
    }
  }, [])

  return (
    <ToolboxEditorProvider>
      <Editor
        resolver={{
          Canvas,
          TextBlock,
          ButtonBlock,
          InputBlock,
        }}
        onNodesChange={handleNodesChange}
      >
        <EditorViewportProvider viewport={viewport}>
          <EditorNodeCommandScope>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
              <EditorCanvas
                projectId={projectId}
                initialContent={initialContent}
                canSave={canSave}
                onSave={onSave}
                onPreview={onPreview}
                isSaving={isSaving}
                canvasWidth={canvasWidth}
                onCanvasWidthChange={onCanvasWidthChange}
                viewport={viewport}
              />
              <ToolboxEditorRegistration
                editorId={pageToolboxEditorId}
                label="Page canvas"
                viewport={viewport}
                craftEditorState={craftCanvasState}
              />

              <div className="h-[calc(100svh-130px)] min-h-[420px]">
                <Toolbox
                  viewport={viewport}
                  onViewportChange={onViewportChange}
                />
              </div>
            </div>
          </EditorNodeCommandScope>
        </EditorViewportProvider>
      </Editor>
    </ToolboxEditorProvider>
  )
}

export function EditorShell({
  projectId = null,
  displayName,
  onSignOut,
}: EditorShellProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [previewContent, setPreviewContent] = useState<Record<
    string,
    unknown
  > | null>(null)
  const [actionMessage, setActionMessage] = useState<string | null>(null)
  const [canvasWidth, setCanvasWidth] = useState(defaultEditorCanvasWidth)

  const projectsQuery = useGetProjects()
  const createProjectMutation = useCreateProject()
  const updateProjectMutation = useUpdateProject()
  const publishProjectMutation = usePublishProject()

  const projects = useMemo(
    () => projectsQuery.data?.data.projects ?? [],
    [projectsQuery.data?.data.projects]
  )
  const viewport = useMemo(
    () => resolveViewportFromWidth(canvasWidth),
    [canvasWidth]
  )
  const firstProjectId = projects[0]?.id ?? null

  const activeProjectId = projectId ?? firstProjectId

  const projectDetailsQuery = useGetProjectById(activeProjectId ?? "", {
    query: {
      queryKey: getGetProjectByIdQueryKey(activeProjectId ?? ""),
      enabled: Boolean(activeProjectId),
    },
  })

  useEffect(() => {
    if (
      projectId ||
      projectsQuery.isLoading ||
      projectsQuery.isError ||
      !firstProjectId
    ) {
      return
    }

    router.replace(`/projects/${firstProjectId}`)
  }, [
    firstProjectId,
    projectId,
    projectsQuery.isError,
    projectsQuery.isLoading,
    router,
  ])

  async function createProject() {
    const response = await createProjectMutation.mutateAsync({
      data: {
        title: `Untitled ${projects.length + 1}`,
        content: defaultEditorContent,
      },
    })

    await queryClient.invalidateQueries({ queryKey: getGetProjectsQueryKey() })
    router.push(`/projects/${response.data.id}`)
  }

  async function saveProject(content: Record<string, unknown>) {
    if (!activeProjectId) {
      return
    }

    const currentProject = projectDetailsQuery.data?.data
    await updateProjectMutation.mutateAsync({
      projectId: activeProjectId,
      data: {
        title: currentProject?.title ?? "Untitled",
        description: currentProject?.description ?? undefined,
        content,
      },
    })

    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getGetProjectsQueryKey() }),
      projectDetailsQuery.refetch(),
    ])
  }

  async function togglePublish() {
    if (!activeProjectId) {
      return
    }

    const current = projectDetailsQuery.data?.data
    if (!current) {
      return
    }

    try {
      await publishProjectMutation.mutateAsync({
        projectId: activeProjectId,
        data: {
          isPublished: !current.isPublished,
        },
      })

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getGetProjectsQueryKey() }),
        projectDetailsQuery.refetch(),
      ])

      setActionMessage(
        !current.isPublished ? "Project published" : "Project unpublished"
      )
    } catch (error) {
      setActionMessage(
        error instanceof Error ? error.message : "Publish action failed"
      )
    }
  }

  function getPublicPreviewUrl(projectId: string) {
    if (typeof window === "undefined") {
      return `/preview/${projectId}`
    }

    return new URL(`/preview/${projectId}`, window.location.origin).toString()
  }

  function openPublicPreview() {
    if (!activeProjectId || typeof window === "undefined") {
      return
    }

    window.open(
      getPublicPreviewUrl(activeProjectId),
      "_blank",
      "noopener,noreferrer"
    )
  }

  async function copyPublicLink() {
    if (!activeProjectId || typeof window === "undefined") {
      return
    }

    try {
      const publicUrl = getPublicPreviewUrl(activeProjectId)
      await window.navigator.clipboard.writeText(publicUrl)
      setActionMessage("Preview link copied")
    } catch {
      setActionMessage("Could not copy link")
    }
  }

  function navigateToProject(nextProjectId: string) {
    router.push(`/projects/${nextProjectId}`)
  }

  function handleViewportChange(nextViewport: EditorViewport) {
    setCanvasWidth(getViewportPresetWidth(nextViewport))
  }

  function handleCanvasWidthChange(nextWidth: number) {
    setCanvasWidth(clampCanvasWidth(nextWidth))
  }

  const isActiveProjectUnavailable =
    Boolean(projectId) && projectDetailsQuery.isError

  return (
    <div className="min-h-svh bg-background p-4 sm:p-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl border border-border bg-background">
            <Icons.seeCraft className="h-7 w-5" title="SeeCraft" />
          </span>
          <div>
            <h1 className="text-lg font-semibold">Visual Editor</h1>
            <p className="text-xs text-muted-foreground">
              Welcome, {displayName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {projectDetailsQuery.data?.data ? (
            <>
              <Button
                variant={
                  projectDetailsQuery.data.data.isPublished
                    ? "default"
                    : "outline"
                }
                size="sm"
                onClick={() => {
                  void togglePublish()
                }}
                disabled={publishProjectMutation.isPending}
              >
                {projectDetailsQuery.data.data.isPublished
                  ? "Published"
                  : "Publish"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={openPublicPreview}
                disabled={!projectDetailsQuery.data.data.isPublished}
              >
                Open
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  void copyPublicLink()
                }}
                disabled={!projectDetailsQuery.data.data.isPublished}
              >
                Copy preview link
              </Button>
            </>
          ) : null}
          <Button variant="outline" onClick={onSignOut}>
            Sign out
          </Button>
        </div>
      </header>

      {actionMessage ? (
        <p className="mb-3 text-sm text-muted-foreground">{actionMessage}</p>
      ) : null}

      {projectsQuery.isLoading ? (
        <Card>
          <CardHeader>
            <CardTitle>Loading projects...</CardTitle>
            <CardDescription>Preparing your workspace</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {projectsQuery.isError ? (
        <Card>
          <CardHeader>
            <CardTitle>Could not load projects</CardTitle>
            <CardDescription>
              Check your API connection and database, then retry.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => {
                void projectsQuery.refetch()
              }}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!projectsQuery.isLoading &&
      !projectsQuery.isError &&
      projects.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No projects yet</CardTitle>
            <CardDescription>
              Create your first project to start editing.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={createProject}
              disabled={createProjectMutation.isPending}
            >
              {createProjectMutation.isPending
                ? "Creating..."
                : "Create first project"}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!projectsQuery.isLoading &&
      !projectsQuery.isError &&
      projects.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <div className="h-[calc(100svh-130px)] min-h-[420px]">
            <ProjectsSidebar
              projects={projects}
              selectedProjectId={activeProjectId}
              onSelectProject={navigateToProject}
              onCreateProject={createProject}
            />
          </div>

          {isActiveProjectUnavailable ? (
            <Card>
              <CardHeader>
                <CardTitle>Project unavailable</CardTitle>
                <CardDescription>
                  This project could not be loaded. Pick another project from
                  the sidebar.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <EditorWorkspace
              key={activeProjectId ?? "no-project"}
              projectId={activeProjectId}
              initialContent={
                (projectDetailsQuery.data?.data.content as Record<
                  string,
                  unknown
                > | null) ?? null
              }
              canSave={
                Boolean(activeProjectId) &&
                !projectDetailsQuery.isLoading &&
                !projectDetailsQuery.isError
              }
              onSave={saveProject}
              onPreview={(content) => setPreviewContent(content)}
              isSaving={updateProjectMutation.isPending}
              canvasWidth={canvasWidth}
              onCanvasWidthChange={handleCanvasWidthChange}
              viewport={viewport}
              onViewportChange={handleViewportChange}
            />
          )}
        </div>
      ) : null}

      {previewContent ? (
        <ProjectPreview
          content={previewContent}
          initialCanvasWidth={canvasWidth}
          onClose={() => setPreviewContent(null)}
        />
      ) : null}
    </div>
  )
}
