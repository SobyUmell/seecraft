import { prisma } from "@repo/db"
import { Hono } from "hono"
import { HTTPException } from "hono/http-exception"
import { feedbackSchema } from "./project-schemas.js"

export const publicProjectsRouter = new Hono()

publicProjectsRouter.get("/:projectId", async (c) => {
  const projectId = c.req.param("projectId")

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      isPublished: true,
    },
    select: {
      id: true,
      title: true,
      description: true,
      content: true,
      updatedAt: true,
    },
  })

  if (!project) {
    throw new HTTPException(404, { message: "Published project not found" })
  }

  return c.json(project)
})

publicProjectsRouter.post("/:projectId/feedback", async (c) => {
  const projectId = c.req.param("projectId")
  const body = await c.req.json()
  const payload = feedbackSchema.parse(body)

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      isPublished: true,
    },
    select: {
      id: true,
    },
  })

  if (!project) {
    throw new HTTPException(404, { message: "Published project not found" })
  }

  const feedback = await prisma.feedbackSubmission.create({
    data: {
      projectId,
      data: payload.data,
    },
    select: {
      id: true,
      createdAt: true,
    },
  })

  return c.json(feedback, 201)
})
