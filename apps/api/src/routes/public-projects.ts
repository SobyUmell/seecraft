import { prisma } from "@repo/db"
import { Hono } from "hono"
import { HTTPException } from "hono/http-exception"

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
