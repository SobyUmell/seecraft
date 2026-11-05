import { ProjectFeedbackPage } from "@/pages/project-feedback"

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
