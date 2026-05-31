"use client"

import { useGetPublicProjectById } from "@/src/shared/api/generated/seecraft"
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

  return (
    <ProjectRenderer
      content={projectQuery.data.data.content as Record<string, unknown>}
      projectId={projectId}
    />
  )
}
