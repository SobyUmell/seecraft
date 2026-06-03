"use client"

import { Editor } from "@craftjs/core"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  getGetProjectByIdQueryKey,
  getGetProjectsQueryKey,
  useCreateProject,
  useGetProjectById,
  useGetProjects,
  usePublishProject,
  useUpdateProject,
} from "@/src/shared/api/generated/seecraft"
import type { Project } from "@/src/shared/api/generated/model"
import { customInstance } from "@/src/shared/api/http-client"
import { defaultEditorContent } from "@/src/entities/project/model/default-content"
import {
  normalizeExistingEditorProjectContent,
  type EditorProjectContent,
} from "@/src/entities/project/model/editor-content"
import { Button } from "@workspace/ui/components/button"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { Icons } from "@workspace/ui/icons"
import {
  ButtonBlock,
  Canvas,
  FormBlock,
  ImageBlock,
  InputBlock,
  TextBlock,
  VideoBlock,
} from "./craft-nodes"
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
import { Toolbox } from "./toolbox"
import { ToolboxEditorRegistration } from "./toolbox-editor-registration"
import {
  defaultEditorCanvasWidth,
  getViewportPresetWidth,
  resolveViewportFromWidth,
  type EditorViewport,
} from "./editor-responsive"
import { EditorViewportProvider } from "./editor-viewport-context"
import Link from "next/link"

type EditorShellProps = {
  projectId?: string | null
  displayName: string
  onSignOut: () => void
}

type EditorWorkspaceProps = {
  projectId: string | null
  initialContent: EditorProjectContent
  canSave: boolean
  onSave: (content: Record<string, unknown>) => void
  isSaving: boolean
  canvasWidth: number
  viewport: EditorViewport
  onViewportChange: (viewport: EditorViewport) => void
  isInspectorOpen: boolean
  onInspectorOpenChange: (open: boolean) => void
}

type ProjectSortKey = "title" | "updatedAt" | "createdAt" | "isPublished"

type ProjectSortDirection = "asc" | "desc"

type ProjectsTableProps = {
  projects: Project[]
  onCreateProject: () => void
  onOpenProject: (projectId: string) => void
  onOpenFeedback: (projectId: string) => void
  onEditProject: (project: Project) => void
  onDeleteProject: (project: Project) => void
  isCreating: boolean
  deletingProjectId: string | null
}

function formatProjectDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
}

function ProjectsTable({
  projects,
  onCreateProject,
  onOpenProject,
  onOpenFeedback,
  onEditProject,
  onDeleteProject,
  isCreating,
  deletingProjectId,
}: ProjectsTableProps) {
  const [search, setSearch] = useState("")
  const [sortKey, setSortKey] = useState<ProjectSortKey>("updatedAt")
  const [sortDirection, setSortDirection] =
    useState<ProjectSortDirection>("desc")
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize, setPageSize] = useState(5)

  const filteredProjects = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return projects.filter((project) => {
      if (!normalizedSearch) {
        return true
      }

      return [project.title, project.description ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch)
    })
  }, [projects, search])

  const sortedProjects = useMemo(() => {
    return [...filteredProjects].sort((left, right) => {
      let comparison = 0

      if (sortKey === "title") {
        comparison = left.title.localeCompare(right.title)
      }

      if (sortKey === "isPublished") {
        comparison = Number(left.isPublished) - Number(right.isPublished)
      }

      if (sortKey === "updatedAt" || sortKey === "createdAt") {
        comparison =
          new Date(left[sortKey]).getTime() - new Date(right[sortKey]).getTime()
      }

      return sortDirection === "asc" ? comparison : -comparison
    })
  }, [filteredProjects, sortDirection, sortKey])

  const pageCount = Math.max(1, Math.ceil(sortedProjects.length / pageSize))
  const currentPageIndex = Math.min(pageIndex, pageCount - 1)
  const paginatedProjects = sortedProjects.slice(
    currentPageIndex * pageSize,
    currentPageIndex * pageSize + pageSize
  )

  function changeSort(nextSortKey: ProjectSortKey) {
    setPageIndex(0)
    setSortKey((currentSortKey) => {
      if (currentSortKey === nextSortKey) {
        setSortDirection((currentDirection) =>
          currentDirection === "asc" ? "desc" : "asc"
        )
        return currentSortKey
      }

      setSortDirection(nextSortKey === "title" ? "asc" : "desc")
      return nextSortKey
    })
  }

  function getSortLabel(nextSortKey: ProjectSortKey) {
    if (sortKey !== nextSortKey) {
      return ""
    }

    return sortDirection === "asc" ? " asc" : " desc"
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Projects</CardTitle>
          <CardDescription>
            Search, sort, edit, and delete your projects.
          </CardDescription>
        </div>
        <Button onClick={onCreateProject} disabled={isCreating}>
          {isCreating ? "Creating..." : "New project"}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Input
            className="sm:max-w-sm"
            placeholder="Search projects..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPageIndex(0)
            }}
          />
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Rows
            <select
              className="h-8 rounded-lg border border-border bg-background px-2 text-foreground"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value))
                setPageIndex(0)
              }}
            >
              {[5, 10, 20].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button variant="ghost" onClick={() => changeSort("title")}>
                  Title{getSortLabel("title")}
                </Button>
              </TableHead>
              <TableHead>Description</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => changeSort("isPublished")}
                >
                  Status{getSortLabel("isPublished")}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => changeSort("updatedAt")}>
                  Updated{getSortLabel("updatedAt")}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => changeSort("createdAt")}>
                  Created{getSortLabel("createdAt")}
                </Button>
              </TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedProjects.length > 0 ? (
              paginatedProjects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.title}</TableCell>
                  <TableCell className="max-w-[260px] truncate text-muted-foreground">
                    {project.description || "No description"}
                  </TableCell>
                  <TableCell>
                    {project.isPublished ? "Published" : "Draft"}
                  </TableCell>
                  <TableCell>{formatProjectDate(project.updatedAt)}</TableCell>
                  <TableCell>{formatProjectDate(project.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenProject(project.id)}
                      >
                        Open
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenFeedback(project.id)}
                      >
                        Feedback
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onEditProject(project)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => onDeleteProject(project)}
                        disabled={deletingProjectId === project.id}
                      >
                        {deletingProjectId === project.id
                          ? "Deleting..."
                          : "Delete"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-muted-foreground"
                >
                  No projects found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            Showing {paginatedProjects.length} of {sortedProjects.length}{" "}
            project
            {sortedProjects.length === 1 ? "" : "s"}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPageIndex(Math.max(0, currentPageIndex - 1))}
              disabled={currentPageIndex === 0}
            >
              Previous
            </Button>
            <span>
              Page {currentPageIndex + 1} of {pageCount}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPageIndex(currentPageIndex + 1)}
              disabled={currentPageIndex >= pageCount - 1}
            >
              Next
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function EditorWorkspace({
  projectId,
  initialContent,
  canSave,
  onSave,
  isSaving,
  canvasWidth,
  viewport,
  onViewportChange,
  isInspectorOpen,
  onInspectorOpenChange,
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
          FormBlock,
          ImageBlock,
          VideoBlock,
        }}
        onNodesChange={handleNodesChange}
      >
        <EditorViewportProvider viewport={viewport}>
          <EditorNodeCommandScope>
            <div className="relative h-full min-h-0 overflow-hidden">
              <EditorCanvas
                projectId={projectId}
                initialContent={initialContent}
                canSave={canSave}
                onSave={onSave}
                isSaving={isSaving}
                canvasWidth={canvasWidth}
                toolbarPortalId="editor-navbar-actions"
              />
              <ToolboxEditorRegistration
                editorId={pageToolboxEditorId}
                label="Page canvas"
                viewport={viewport}
                craftEditorState={craftCanvasState}
              />

              <SidebarProvider
                className="pointer-events-none fixed inset-y-0 right-0 z-30 min-h-0 w-auto bg-transparent"
                style={{ "--sidebar-width": "24rem" } as CSSProperties}
                open={isInspectorOpen}
                onOpenChange={onInspectorOpenChange}
              >
                <Sidebar
                  side="right"
                  variant="floating"
                  collapsible="offcanvas"
                  className="pointer-events-auto top-[96px] right-4 bottom-4 z-30 h-auto"
                >
                  <SidebarHeader className="flex-row items-center justify-end gap-2 border-b border-sidebar-border">
                    <SidebarTrigger />
                  </SidebarHeader>
                  <SidebarContent>
                    <Toolbox
                      viewport={viewport}
                      onViewportChange={onViewportChange}
                    />
                  </SidebarContent>
                </Sidebar>
                {!isInspectorOpen ? (
                  <SidebarTrigger className="pointer-events-auto fixed top-[104px] right-4 z-40 border border-border bg-background/90 shadow-lg backdrop-blur" />
                ) : null}
              </SidebarProvider>
            </div>
          </EditorNodeCommandScope>
        </EditorViewportProvider>
      </Editor>
    </ToolboxEditorProvider>
  )
}

export function EditorShell({ projectId = null, onSignOut }: EditorShellProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [actionMessage, setActionMessage] = useState<string | null>(null)
  const [canvasWidth, setCanvasWidth] = useState(defaultEditorCanvasWidth)
  const [isInspectorOpen, setIsInspectorOpen] = useState(true)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [editingTitle, setEditingTitle] = useState("")
  const [editingDescription, setEditingDescription] = useState("")
  const [editProjectError, setEditProjectError] = useState<string | null>(null)

  const projectsQuery = useGetProjects()
  const createProjectMutation = useCreateProject()
  const updateProjectMutation = useUpdateProject()
  const publishProjectMutation = usePublishProject()
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(
    null
  )

  const projects = useMemo(
    () => projectsQuery.data?.data.projects ?? [],
    [projectsQuery.data?.data.projects]
  )
  const viewport = useMemo(
    () => resolveViewportFromWidth(canvasWidth),
    [canvasWidth]
  )

  const activeProjectId = projectId ?? null

  const projectDetailsQuery = useGetProjectById(activeProjectId ?? "", {
    query: {
      queryKey: getGetProjectByIdQueryKey(activeProjectId ?? ""),
      enabled: Boolean(activeProjectId),
    },
  })
  const activeProject = projectDetailsQuery.data?.data ?? null
  const activeProjectContent = useMemo(
    () =>
      activeProject
        ? normalizeExistingEditorProjectContent(
            activeProject.content as Record<string, unknown>
          )
        : null,
    [activeProject]
  )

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

  function startEditingProject(project: Project) {
    setEditingProject(project)
    setEditingTitle(project.title)
    setEditingDescription(project.description ?? "")
    setEditProjectError(null)
  }

  async function editProject() {
    if (!editingProject) {
      return
    }

    const trimmedTitle = editingTitle.trim()
    if (trimmedTitle.length < 2) {
      setEditProjectError("Project title must be at least 2 characters.")
      return
    }

    try {
      await updateProjectMutation.mutateAsync({
        projectId: editingProject.id,
        data: {
          title: trimmedTitle,
          description: editingDescription.trim(),
          content: editingProject.content,
        },
      })

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getGetProjectsQueryKey() }),
        activeProjectId === editingProject.id
          ? projectDetailsQuery.refetch()
          : undefined,
      ])
      setEditingProject(null)
      setActionMessage("Project updated")
    } catch (error) {
      setEditProjectError(
        error instanceof Error ? error.message : "Could not update project"
      )
    }
  }

  async function deleteProject(project: Project) {
    if (typeof window === "undefined") {
      return
    }

    const confirmed = window.confirm(`Delete "${project.title}"?`)
    if (!confirmed) {
      return
    }

    try {
      setDeletingProjectId(project.id)
      await customInstance(`/api/projects/${project.id}`, { method: "DELETE" })
      await queryClient.invalidateQueries({
        queryKey: getGetProjectsQueryKey(),
      })

      if (activeProjectId === project.id) {
        router.push("/")
      }

      setActionMessage("Project deleted")
    } catch (error) {
      setActionMessage(
        error instanceof Error ? error.message : "Could not delete project"
      )
    } finally {
      setDeletingProjectId(null)
    }
  }

  async function saveProject(content: Record<string, unknown>) {
    const currentProject = projectDetailsQuery.data?.data
    if (!activeProjectId || !currentProject) {
      return
    }

    await updateProjectMutation.mutateAsync({
      projectId: activeProjectId,
      data: {
        title: currentProject.title,
        description: currentProject.description ?? undefined,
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
      toast.success("Preview link copied")
    } catch {
      toast.error("Could not copy link")
    }
  }

  function navigateToProject(nextProjectId: string) {
    router.push(`/projects/${nextProjectId}`)
  }

  function navigateToProjectFeedback(nextProjectId: string) {
    router.push(`/projects/${nextProjectId}/feedback`)
  }

  function handleViewportChange(nextViewport: EditorViewport) {
    setCanvasWidth(getViewportPresetWidth(nextViewport))
  }

  const isActiveProjectUnavailable =
    Boolean(projectId) && projectDetailsQuery.isError
  const isProjectEditor = Boolean(projectId)

  return (
    <div
      className={
        isProjectEditor
          ? "h-svh overflow-hidden bg-background"
          : "min-h-svh bg-background p-4 sm:p-6"
      }
    >
      <header
        className={
          isProjectEditor
            ? "fixed top-4 right-4 left-4 z-40 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-lg backdrop-blur"
            : "mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3"
        }
      >
        <div className="flex items-center gap-3">
          <Link href={"/"} className="inline-flex items-center gap-2 font-bold">
            <Icons.seeCraft className="h-7 w-5" title="SeeCraft" />
            <span>SeeCraft</span>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          {isProjectEditor ? (
            <>
              <div
                id="editor-navbar-actions"
                className="flex items-center gap-2"
              />
            </>
          ) : null}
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
                <Icons.sparkles className="size-3.5" />
                {projectDetailsQuery.data.data.isPublished ? "Live" : "Publish"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={openPublicPreview}
                disabled={!projectDetailsQuery.data.data.isPublished}
              >
                <Icons.eye className="size-3.5" />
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
                <Icons.copy className="size-3.5" />
                Copy link
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  navigateToProjectFeedback(projectDetailsQuery.data.data.id)
                }
              >
                <Icons.clipboardList className="size-3.5" />
                Feedback
              </Button>
            </>
          ) : null}
          <Button variant="outline" onClick={onSignOut}>
            <Icons.userRound className="size-3.5" />
            Sign out
          </Button>
        </div>
      </header>

      {actionMessage ? (
        <p
          className={
            isProjectEditor
              ? "fixed top-[84px] left-4 z-40 text-sm text-muted-foreground"
              : "mb-3 text-sm text-muted-foreground"
          }
        >
          {actionMessage}
        </p>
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
      projects.length === 0 &&
      !projectId ? (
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
      projects.length > 0 &&
      !projectId ? (
        <>
          <ProjectsTable
            projects={projects}
            onCreateProject={createProject}
            onOpenProject={navigateToProject}
            onOpenFeedback={navigateToProjectFeedback}
            onEditProject={startEditingProject}
            onDeleteProject={(project) => {
              void deleteProject(project)
            }}
            isCreating={createProjectMutation.isPending}
            deletingProjectId={deletingProjectId}
          />
          <AlertDialog
            open={Boolean(editingProject)}
            onOpenChange={(open) => {
              if (!open) {
                setEditingProject(null)
                setEditProjectError(null)
              }
            }}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Edit project</AlertDialogTitle>
                <AlertDialogDescription>
                  Update the project name and description.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="grid gap-3">
                {editProjectError ? (
                  <Alert variant="destructive">
                    <AlertTitle>Could not update project</AlertTitle>
                    <AlertDescription>{editProjectError}</AlertDescription>
                  </Alert>
                ) : null}
                <div className="grid gap-1.5">
                  <label
                    className="text-sm font-medium"
                    htmlFor="project-title"
                  >
                    Project name
                  </label>
                  <Input
                    id="project-title"
                    value={editingTitle}
                    onChange={(event) => {
                      setEditingTitle(event.target.value)
                      setEditProjectError(null)
                    }}
                  />
                </div>
                <div className="grid gap-1.5">
                  <label
                    className="text-sm font-medium"
                    htmlFor="project-description"
                  >
                    Description
                  </label>
                  <Input
                    id="project-description"
                    value={editingDescription}
                    onChange={(event) =>
                      setEditingDescription(event.target.value)
                    }
                  />
                </div>
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={updateProjectMutation.isPending}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  disabled={updateProjectMutation.isPending}
                  onClick={(event) => {
                    event.preventDefault()
                    void editProject()
                  }}
                >
                  {updateProjectMutation.isPending ? "Saving..." : "Save"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      ) : null}

      {!projectsQuery.isLoading && !projectsQuery.isError && projectId ? (
        <div className="fixed inset-x-4 top-[96px] bottom-4">
          {isActiveProjectUnavailable ? (
            <Card>
              <CardHeader>
                <CardTitle>Project unavailable</CardTitle>
                <CardDescription>
                  This project could not be loaded. Return to the projects list
                  and pick another project.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : !activeProject ? (
            <Card>
              <CardHeader>
                <CardTitle>Loading project...</CardTitle>
                <CardDescription>
                  Fetching the saved canvas before opening the editor.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : !activeProjectContent ? (
            <Card>
              <CardHeader>
                <CardTitle>Project content unavailable</CardTitle>
                <CardDescription>
                  This project loaded, but its saved canvas content is not a
                  valid editor document.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <EditorWorkspace
              key={activeProjectId ?? "no-project"}
              projectId={activeProjectId}
              initialContent={activeProjectContent}
              canSave={
                Boolean(activeProjectId) &&
                Boolean(activeProjectContent) &&
                !projectDetailsQuery.isError
              }
              onSave={saveProject}
              isSaving={updateProjectMutation.isPending}
              canvasWidth={canvasWidth}
              viewport={viewport}
              onViewportChange={handleViewportChange}
              isInspectorOpen={isInspectorOpen}
              onInspectorOpenChange={setIsInspectorOpen}
            />
          )}
        </div>
      ) : null}
    </div>
  )
}
