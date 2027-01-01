"use client"

import { useMemo, useState } from "react"
import type { ProjectSummary } from "@/entities/project"
import { useI18n } from "@/shared/i18n"
import { formatDateTime } from "@/shared/lib"
import { IconButton } from "@/shared/ui"
import { Button } from "@workspace/ui/components/button"
import { Icons } from "@workspace/ui/icons"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"

type ProjectSortKey = "title" | "updatedAt" | "createdAt" | "isPublished"

type ProjectSortDirection = "asc" | "desc"

type ProjectsTableProps = {
  projects: ProjectSummary[]
  templateAction: React.ReactNode
  onCreateProject: () => void
  onOpenProject: (projectId: string) => void
  onOpenFeedback: (projectId: string) => void
  onEditProject: (project: ProjectSummary) => void
  onDeleteProject: (project: ProjectSummary) => void
  isCreating: boolean
  deletingProjectId: string | null
}

export function ProjectsTable({
  projects,
  templateAction,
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

    if (sortKey === nextSortKey) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
      return
    }

    setSortKey(nextSortKey)
    setSortDirection(nextSortKey === "title" ? "asc" : "desc")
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
        <div className="flex flex-wrap gap-2">
          {templateAction}
          <Button onClick={onCreateProject} disabled={isCreating}>
            {isCreating ? t.projectCreating : t.projectNew}
          </Button>
        </div>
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
                    {formatDateTime(project.updatedAt, locale)}
                  </TableCell>
                  <TableCell>
                    {formatDateTime(project.createdAt, locale)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenProject(project.id)}
                      >
                        {t.open}
                      </Button>
                      <IconButton
                        variant="ghost"
                        label={t.feedback}
                        onClick={() => onOpenFeedback(project.id)}
                      >
                        <Icons.messageSquareText className="size-3.5" />
                      </IconButton>
                      <IconButton
                        variant="ghost"
                        label={t.edit}
                        onClick={() => onEditProject(project)}
                      >
                        <Icons.pencil className="size-3.5" />
                      </IconButton>
                      <IconButton
                        variant="ghost"
                        label={
                          deletingProjectId === project.id
                            ? t.deleting
                            : t.delete
                        }
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => onDeleteProject(project)}
                        disabled={deletingProjectId === project.id}
                      >
                        {deletingProjectId === project.id ? (
                          <Icons.loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Icons.trash2 className="size-3.5" />
                        )}
                      </IconButton>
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
