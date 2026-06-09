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
import { useI18n } from "@/src/shared/i18n/i18n-provider"
import type { Messages } from "@/src/shared/i18n/translations"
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

function createLocalizedDefaultEditorContent(messages: Messages) {
  const content = JSON.parse(
    JSON.stringify(defaultEditorContent)
  ) as EditorProjectContent
  const textProps = content.page["node-text-1"]?.props
  const buttonProps = content.page["node-button-1"]?.props

  if (textProps) {
    textProps.text = messages.defaultHeroText
  }

  if (buttonProps) {
    buttonProps.text = messages.defaultCtaText
  }

  return content
}

function formatProjectDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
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
  const { locale, messages: t } = useI18n()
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

    return sortDirection === "asc" ? t.sortAsc : t.sortDesc
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>{t.projectsTitle}</CardTitle>
          <CardDescription>{t.projectsDescription}</CardDescription>
        </div>
        <Button onClick={onCreateProject} disabled={isCreating}>
          {isCreating ? t.projectCreating : t.projectNew}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Input
            className="sm:max-w-sm"
            placeholder={t.projectsSearchPlaceholder}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPageIndex(0)
            }}
          />
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            {t.projectsRows}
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
                  {t.projectTitle}
                  {getSortLabel("title")}
                </Button>
              </TableHead>
              <TableHead>{t.projectDescription}</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => changeSort("isPublished")}
                >
                  {t.projectStatus}
                  {getSortLabel("isPublished")}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => changeSort("updatedAt")}>
                  {t.projectUpdated}
                  {getSortLabel("updatedAt")}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => changeSort("createdAt")}>
                  {t.projectCreated}
                  {getSortLabel("createdAt")}
                </Button>
              </TableHead>
              <TableHead className="text-right">{t.projectActions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedProjects.length > 0 ? (
              paginatedProjects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.title}</TableCell>
                  <TableCell className="max-w-[260px] truncate text-muted-foreground">
                    {project.description || t.projectNoDescription}
                  </TableCell>
                  <TableCell>
                    {project.isPublished ? t.projectPublished : t.projectDraft}
                  </TableCell>
                  <TableCell>
                    {formatProjectDate(project.updatedAt, locale)}
                  </TableCell>
                  <TableCell>
                    {formatProjectDate(project.createdAt, locale)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenProject(project.id)}
                      >
                        {t.open}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenFeedback(project.id)}
                      >
                        {t.feedback}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onEditProject(project)}
                      >
                        {t.edit}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => onDeleteProject(project)}
                        disabled={deletingProjectId === project.id}
                      >
                        {deletingProjectId === project.id
                          ? t.deleting
                          : t.delete}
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
                  {t.projectNoProjectsFound}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            {t.projectsShowing(paginatedProjects.length, sortedProjects.length)}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPageIndex(Math.max(0, currentPageIndex - 1))}
              disabled={currentPageIndex === 0}
            >
              {t.paginationPrevious}
            </Button>
            <span>{t.paginationPageOf(currentPageIndex + 1, pageCount)}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPageIndex(currentPageIndex + 1)}
              disabled={currentPageIndex >= pageCount - 1}
            >
              {t.paginationNext}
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
  const { messages: t } = useI18n()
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
                label={t.pageCanvas}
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
  const { messages: t } = useI18n()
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
        title: t.projectUntitled(projects.length + 1),
        content: createLocalizedDefaultEditorContent(t),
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
      setEditProjectError(t.projectTitleTooShort)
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
      setActionMessage(t.projectUpdatedMessage)
    } catch (error) {
      setEditProjectError(
        error instanceof Error ? error.message : t.projectCouldNotUpdate
      )
    }
  }

  async function deleteProject(project: Project) {
    if (typeof window === "undefined") {
      return
    }

    const confirmed = window.confirm(t.projectDeleteConfirm(project.title))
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

      setActionMessage(t.projectDeletedMessage)
    } catch (error) {
      setActionMessage(
        error instanceof Error ? error.message : t.projectCouldNotDelete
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
        !current.isPublished
          ? t.projectPublishedMessage
          : t.projectUnpublishedMessage
      )
    } catch (error) {
      setActionMessage(
        error instanceof Error ? error.message : t.projectPublishActionFailed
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
      toast.success(t.previewLinkCopied)
    } catch {
      toast.error(t.previewLinkCopyFailed)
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
                {projectDetailsQuery.data.data.isPublished
                  ? t.projectLive
                  : t.projectPublish}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={openPublicPreview}
                disabled={!projectDetailsQuery.data.data.isPublished}
              >
                <Icons.eye className="size-3.5" />
                {t.open}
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
                {t.projectCopyLink}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  navigateToProjectFeedback(projectDetailsQuery.data.data.id)
                }
              >
                <Icons.clipboardList className="size-3.5" />
                {t.feedback}
              </Button>
            </>
          ) : null}
          <Button variant="outline" onClick={onSignOut}>
            <Icons.userRound className="size-3.5" />
            {t.signOut}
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
            <CardTitle>{t.projectsLoading}</CardTitle>
            <CardDescription>{t.projectsLoadingDescription}</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {projectsQuery.isError ? (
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
      ) : null}

      {!projectsQuery.isLoading &&
      !projectsQuery.isError &&
      projects.length === 0 &&
      !projectId ? (
        <Card>
          <CardHeader>
            <CardTitle>{t.projectsEmptyTitle}</CardTitle>
            <CardDescription>{t.projectsEmptyDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={createProject}
              disabled={createProjectMutation.isPending}
            >
              {createProjectMutation.isPending
                ? t.projectCreating
                : t.projectCreateFirst}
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
                <AlertDialogTitle>{t.projectEditTitle}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t.projectEditDescription}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="grid gap-3">
                {editProjectError ? (
                  <Alert variant="destructive">
                    <AlertTitle>{t.projectCouldNotUpdate}</AlertTitle>
                    <AlertDescription>{editProjectError}</AlertDescription>
                  </Alert>
                ) : null}
                <div className="grid gap-1.5">
                  <label
                    className="text-sm font-medium"
                    htmlFor="project-title"
                  >
                    {t.projectName}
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
                    {t.projectDescription}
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
                  {t.cancel}
                </AlertDialogCancel>
                <AlertDialogAction
                  disabled={updateProjectMutation.isPending}
                  onClick={(event) => {
                    event.preventDefault()
                    void editProject()
                  }}
                >
                  {updateProjectMutation.isPending ? t.saving : t.save}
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
                <CardTitle>{t.projectUnavailable}</CardTitle>
                <CardDescription>
                  {t.projectUnavailableDescription}
                </CardDescription>
              </CardHeader>
            </Card>
          ) : !activeProject ? (
            <Card>
              <CardHeader>
                <CardTitle>{t.projectLoading}</CardTitle>
                <CardDescription>{t.projectLoadingDescription}</CardDescription>
              </CardHeader>
            </Card>
          ) : !activeProjectContent ? (
            <Card>
              <CardHeader>
                <CardTitle>{t.projectContentUnavailable}</CardTitle>
                <CardDescription>
                  {t.projectContentUnavailableDescription}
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
