"use client"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

type ProjectItem = {
  id: string
  title: string
  updatedAt: string
}

type ProjectsSidebarProps = {
  projects: ProjectItem[]
  selectedProjectId: string | null
  onSelectProject: (projectId: string) => void
  onCreateProject: () => void
}

export function ProjectsSidebar({
  projects,
  selectedProjectId,
  onSelectProject,
  onCreateProject,
}: ProjectsSidebarProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-center justify-between gap-2">
        <CardTitle className="text-sm">Projects</CardTitle>
        <Button size="sm" variant="secondary" onClick={onCreateProject}>
          New
        </Button>
      </CardHeader>
      <CardContent className="space-y-2 overflow-y-auto pb-6">
        {projects.map((project) => (
          <button
            key={project.id}
            className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition ${
              selectedProjectId === project.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-card-foreground hover:bg-accent"
            }`}
            onClick={() => onSelectProject(project.id)}
          >
            <p className="font-medium">{project.title}</p>
            <p className="mt-1 text-xs opacity-70">
              Updated {new Date(project.updatedAt).toLocaleDateString()}
            </p>
          </button>
        ))}
      </CardContent>
    </Card>
  )
}
