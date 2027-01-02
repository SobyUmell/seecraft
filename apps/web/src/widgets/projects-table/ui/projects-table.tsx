"use client"

import { useMemo, useState } from "react"
import type { ProjectSummary } from "@/entities/project"
import { useI18n } from "@/shared/i18n"
import { formatDateTime } from "@/shared/lib"
import { ProjectThumbnail } from "./project-thumbnail"
import { Favorite, ProjectActions } from "./project-actions"
import { Button } from "@workspace/ui/components/button"
import { Icons } from "@workspace/ui/icons"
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
  heading: string
  feedbackMode: boolean
  onOpenProject: (projectId: string) => void
  onOpenFeedback: (projectId: string) => void
  onEditProject: (project: ProjectSummary) => void
  onDeleteProject: (project: ProjectSummary) => void

  deletingProjectId: string | null
}

export function ProjectsTable({
  projects,
  heading,
  feedbackMode,
  onOpenProject,
  onOpenFeedback,
  onEditProject,
  onDeleteProject,

  deletingProjectId,
}: ProjectsTableProps) {
  const { locale, messages: t } = useI18n()
  const [search, setSearch] = useState("")
  const [sortKey, setSortKey] = useState<ProjectSortKey>("updatedAt")
  const [sortDirection, setSortDirection] =
    useState<ProjectSortDirection>("desc")
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize, setPageSize] = useState(9)
  const [grid, setGrid] = useState(!feedbackMode)
  const [status, setStatus] = useState("all")
  function open(p: ProjectSummary) {
    if (feedbackMode) onOpenFeedback(p.id)
    else onOpenProject(p.id)
  }
  function actions(p: ProjectSummary) {
    return (
      <ProjectActions
        project={p}
        edit={() => onEditProject(p)}
        remove={() => onDeleteProject(p)}
        feedback={() => onOpenFeedback(p.id)}
        deleting={deletingProjectId === p.id}
      />
    )
  }

  const filteredProjects = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return projects.filter((project) => {
      if (status !== "all" && project.isPublished !== (status === "published"))
        return false
      if (!normalizedSearch) {
        return true
      }

      return [project.title, project.description ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch)
    })
  }, [projects, search, status])

  const sortedProjects = useMemo(() => {
    return [...filteredProjects].sort((left, right) => {
      if (feedbackMode && left.unread !== right.unread)
        return Number(right.unread) - Number(left.unread)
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
  }, [filteredProjects, sortDirection, sortKey, feedbackMode])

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
    <section className="grid min-w-0 gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto flex items-center gap-2 text-lg font-bold tracking-tight">
          {heading}
          <span className="rounded-md border bg-card px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
            {sortedProjects.length}
          </span>
        </h2>
        <label className="relative max-sm:order-last max-sm:w-full">
          <Icons.search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label={t.projectsSearchPlaceholder}
            className="h-9 bg-card pl-9 sm:w-48"
            placeholder={t.projectsSearchPlaceholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPageIndex(0)
            }}
          />
        </label>
        <div className="flex items-center rounded-lg border bg-card p-0.5">
          {[true, false].map((value) => (
            <Button
              key={String(value)}
              size="icon-sm"
              variant={grid === value ? "secondary" : "ghost"}
              aria-label={value ? t.gridView : t.listView}
              aria-pressed={grid === value}
              onClick={() => setGrid(value)}
            >
              {value ? <Icons.grid /> : <Icons.list />}
            </Button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {(
            [
              ["all", t.libraryAll],
              ["published", t.projectPublished],
              ["draft", t.projectDraft],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              aria-pressed={status === id}
              className="rounded-full px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-white aria-pressed:bg-foreground aria-pressed:text-white"
              onClick={() => {
                setStatus(id)
                setPageIndex(0)
              }}
            >
              {label}{" "}
              <span className="ml-1 tabular-nums opacity-80">
                {id === "all"
                  ? projects.length
                  : projects.filter(
                      (p) => p.isPublished === (id === "published")
                    ).length}
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
          <select
            aria-label={t.sortProjects}
            className="max-w-40 bg-transparent py-1"
            value={sortKey}
            onChange={(e) => changeSort(e.target.value as ProjectSortKey)}
          >
            <option value="updatedAt">{t.projectUpdated}</option>
            <option value="createdAt">{t.projectCreated}</option>
            <option value="title">{t.projectTitle}</option>
            <option value="isPublished">{t.projectStatus}</option>
          </select>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t.sortProjects + getSortLabel(sortKey)}
            onClick={() => changeSort(sortKey)}
          >
            {sortDirection === "asc" ? <Icons.arrowUp /> : <Icons.arrowDown />}
          </Button>
        </div>
      </div>
      {grid ? (
        paginatedProjects.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {paginatedProjects.map((p) => (
              <article
                key={p.id}
                className="relative min-w-0 overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary/50"
              >
                <div className="relative flow-root overflow-hidden border-b bg-[#e5eaec]">
                  <ProjectThumbnail project={p} />
                  <button
                    className="absolute inset-0 rounded-t-xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                    onClick={() => open(p)}
                    aria-label={
                      (feedbackMode ? t.feedback : t.open) + " · " + p.title
                    }
                  />
                  <div className="absolute top-2 right-2 rounded-lg border bg-card shadow-sm">
                    <Favorite project={p} />
                  </div>
                </div>
                <div className="grid gap-1 px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      className="truncate text-left text-sm font-bold hover:text-primary"
                      title={p.title}
                      onClick={() => open(p)}
                    >
                      {p.title}
                    </button>
                    {actions(p)}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span
                        className={
                          p.isPublished
                            ? "size-2 rounded-full bg-primary"
                            : "size-2 rounded-full bg-slate-400"
                        }
                      />
                      {p.isPublished ? t.projectPublished : t.projectDraft}
                    </span>
                    <span aria-hidden>·</span>
                    <time dateTime={p.updatedAt}>
                      {formatDateTime(p.updatedAt, locale)}
                    </time>
                    {p.unread && (
                      <span className="font-bold text-primary">
                        {t.unreadFeedback}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground">
            {t.projectNoProjectsFound}
          </p>
        )
      ) : (
        <div className="min-w-0 rounded-xl border bg-card p-3">
          {" "}
          <Table className="sc-projects">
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
                  <Button
                    variant="ghost"
                    onClick={() => changeSort("updatedAt")}
                  >
                    {t.projectUpdated}
                    {getSortLabel("updatedAt")}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => changeSort("createdAt")}
                  >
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
                    <TableCell>
                      <button
                        type="button"
                        className="block max-w-56 truncate rounded-sm text-left font-semibold hover:text-primary hover:underline focus-visible:ring-2 max-sm:max-w-[42vw]"
                        onClick={() => open(project)}
                        title={project.title}
                      >
                        {project.title}
                      </button>
                      {project.unread && (
                        <span className="block text-xs text-primary">
                          {t.unreadFeedback}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="max-w-[260px] truncate text-muted-foreground">
                      {project.description || t.projectNoDescription}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium ${project.isPublished ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}
                      >
                        <span className="size-1.5 rounded-full bg-current" />
                        {project.isPublished
                          ? t.projectPublished
                          : t.projectDraft}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="block font-medium md:hidden">
                        {t.projectUpdated}
                      </span>
                      {formatDateTime(project.updatedAt, locale)}
                    </TableCell>
                    <TableCell>
                      <span className="block font-medium md:hidden">
                        {t.projectCreated}
                      </span>
                      {formatDateTime(project.createdAt, locale)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Favorite project={project} />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => open(project)}
                        >
                          {t.open}
                        </Button>
                        {actions(project)}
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
        </div>
      )}
      <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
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
            {[5, 9, 10, 20].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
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
    </section>
  )
}
