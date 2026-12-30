import { prisma } from "@repo/db"
import { Hono } from "hono"
import { HTTPException } from "hono/http-exception"
import { authMiddleware } from "../middleware/auth.js"
import type { AppBindings } from "../types.js"
import {
  projectMetadataSchema,
  projectSchema,
  publishSchema,
} from "./project-schemas.js"

export const projectsRouter = new Hono<AppBindings>()

async function assertProjectOwner(projectId: string, ownerId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId },
  })

  if (!project) {
    throw new HTTPException(404, { message: "Project not found" })
  }

  return project
}

projectsRouter.use("*", authMiddleware)

projectsRouter.get("/", async (c) => {
  const auth = c.get("auth")
  const projects = await prisma.project.findMany({
    where: { ownerId: auth.userId },
    orderBy: { updatedAt: "desc" },
  })

  return c.json({ projects })
})

projectsRouter.post("/", async (c) => {
  const auth = c.get("auth")
  const body = await c.req.json()
  const payload = projectSchema.parse(body)

  const project = await prisma.project.create({
    data: {
      ownerId: auth.userId,
      title: payload.title,
      description: payload.description,
      content: payload.content,
    },
  })

  return c.json(project, 201)
})

const summaryFields = {
  id: true,
  ownerId: true,
  title: true,
  description: true,
  isPublished: true,
  createdAt: true,
  updatedAt: true,
} as const

projectsRouter.get("/summaries", async (c) => {
  const projects = await prisma.project.findMany({
    where: { ownerId: c.get("auth").userId },
    orderBy: { updatedAt: "desc" },
    select: summaryFields,
  })
  return c.json({ projects })
})

projectsRouter.patch("/:projectId", async (c) => {
  const where = { id: c.req.param("projectId"), ownerId: c.get("auth").userId }
  const data = projectMetadataSchema.parse(await c.req.json())
  const result = await prisma.project.updateMany({ where, data })
  if (!result.count)
    throw new HTTPException(404, { message: "Project not found" })
  return c.body(null, 204)
})

projectsRouter.get("/:projectId", async (c) => {
  const auth = c.get("auth")
  const projectId = c.req.param("projectId")

  const project = await assertProjectOwner(projectId, auth.userId)

  return c.json(project)
})

projectsRouter.get("/:projectId/feedback", async (c) => {
  const auth = c.get("auth")
  const projectId = c.req.param("projectId")

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: auth.userId,
    },
    select: {
      id: true,
      title: true,
      feedback: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          data: true,
          createdAt: true,
        },
      },
    },
  })

  if (!project) {
    throw new HTTPException(404, { message: "Project not found" })
  }

  return c.json(project)
})

projectsRouter.put("/:projectId", async (c) => {
  const auth = c.get("auth")
  const projectId = c.req.param("projectId")
  const body = await c.req.json()
  const payload = projectSchema.parse(body)

  await assertProjectOwner(projectId, auth.userId)

  const project = await prisma.project.update({
    where: { id: projectId },
    data: {
      title: payload.title,
      description: payload.description,
      content: payload.content,
    },
  })

  return c.json(project)
})

projectsRouter.delete("/:projectId", async (c) => {
  const auth = c.get("auth")
  const projectId = c.req.param("projectId")

  await assertProjectOwner(projectId, auth.userId)

  const project = await prisma.project.delete({
    where: { id: projectId },
  })

  return c.json(project)
})

projectsRouter.patch("/:projectId/publish", async (c) => {
  const auth = c.get("auth")
  const projectId = c.req.param("projectId")
  const body = await c.req.json()
  const payload = publishSchema.parse(body)

  await assertProjectOwner(projectId, auth.userId)

  const project = await prisma.project.update({
    where: { id: projectId },
    data: {
      isPublished: payload.isPublished,
    },
  })

  return c.json(project)
})
