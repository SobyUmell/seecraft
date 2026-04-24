"use client"

import { useGetPublicProjectById } from "@/src/shared/api/generated/seecraft"
import { ThemeToggleButton } from "@/src/features/theme/ui/theme-toggle-button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { ProjectRenderer } from "@/src/widgets/editor/ui/project-renderer"

type PublicPreviewPageProps = {
  projectId: string
}

export function PublicPreviewPage({ projectId }: PublicPreviewPageProps) {
  const projectQuery = useGetPublicProjectById(projectId)

  if (projectQuery.isLoading) {
    return (
      <div className="grid min-h-svh place-items-center text-sm">
        Loading preview...
      </div>
    )
  }

  if (projectQuery.isError || !projectQuery.data?.data) {
    return (
      <div className="mx-auto grid min-h-svh max-w-2xl place-items-center p-4">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Preview unavailable</CardTitle>
            <CardDescription>
              This project is not published or does not exist.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  const project = projectQuery.data.data

  return (
    <div className="min-h-svh bg-[radial-gradient(circle_at_top,_#e8efff,_#f5f7fc_38%,_#e2e8f7_100%)] p-4 sm:p-6 dark:bg-[radial-gradient(circle_at_top,_#1f2840,_#161c2f_42%,_#0f1321_100%)]">
      <header className="mx-auto mb-4 flex w-full max-w-5xl items-center justify-between rounded-2xl border border-border/70 bg-card/80 px-4 py-3 backdrop-blur">
        <div>
          <h1 className="text-lg font-semibold">{project.title}</h1>
          <p className="text-xs text-muted-foreground">
            Public project preview
          </p>
        </div>
        <ThemeToggleButton />
      </header>

      <main className="mx-auto w-full max-w-5xl rounded-2xl border border-border bg-card p-6 shadow-sm">
        <ProjectRenderer content={project.content as Record<string, unknown>} />
      </main>
    </div>
  )
}
