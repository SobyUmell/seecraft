import { PublicPreviewPage } from "@/src/fsd-pages/public-preview-page/ui/public-preview-page"

type PreviewRoutePageProps = {
  params: Promise<{
    projectId: string
  }>
}

export default async function PreviewRoutePage({
  params,
}: PreviewRoutePageProps) {
  const resolved = await params
  return <PublicPreviewPage projectId={resolved.projectId} />
}
