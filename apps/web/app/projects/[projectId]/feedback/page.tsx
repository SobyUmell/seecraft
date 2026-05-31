import { ProjectFeedbackPage } from "@/src/fsd-pages/project-feedback-page/ui/project-feedback-page"

type ProjectFeedbackRoutePageProps = {
  params: Promise<{
    projectId: string
  }>
}

export default async function ProjectFeedbackRoutePage({
  params,
}: ProjectFeedbackRoutePageProps) {
  const resolved = await params

  return <ProjectFeedbackPage projectId={resolved.projectId} />
}
