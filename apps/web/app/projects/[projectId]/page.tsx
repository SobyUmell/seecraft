import { ProjectEditorPage } from "@/pages/project-editor"

type ProjectRoutePageProps = {
  params: Promise<{
    projectId: string
  }>
}

export default async function ProjectRoutePage({
  params,
}: ProjectRoutePageProps) {
  const resolved = await params

  return <ProjectEditorPage projectId={resolved.projectId} />
}
