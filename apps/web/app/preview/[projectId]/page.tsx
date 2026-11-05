import { PublicPreviewPage } from "@/pages/public-preview"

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
