import { EditorPage } from "@/src/fsd-pages/editor-page/ui/editor-page"

type ProjectRoutePageProps = {
  params: Promise<{
    projectId: string
  }>
}

export default async function ProjectRoutePage({
  params,
}: ProjectRoutePageProps) {
  const resolved = await params

  return <EditorPage projectId={resolved.projectId} />
}
