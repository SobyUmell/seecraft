import { prisma } from "@repo/db"
import { Hono } from "hono"
import { HTTPException } from "hono/http-exception"
import { authMiddleware } from "../middleware/auth.js"
import type { AppBindings } from "../types.js"
import { projectSchema, publishSchema } from "./project-schemas.js"

export const projectsRouter = new Hono<AppBindings>()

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

projectsRouter.get("/:projectId", async (c) => {
  const auth = c.get("auth")
  const projectId = c.req.param("projectId")

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: auth.userId,
    },
  })

  if (!project) {
    throw new HTTPException(404, { message: "Project not found" })
  }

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

  const existing = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: auth.userId,
    },
  })

  if (!existing) {
    throw new HTTPException(404, { message: "Project not found" })
  }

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

  const existing = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: auth.userId,
    },
  })

  if (!existing) {
    throw new HTTPException(404, { message: "Project not found" })
  }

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

  const existing = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: auth.userId,
    },
  })

  if (!existing) {
    throw new HTTPException(404, { message: "Project not found" })
  }

  const project = await prisma.project.update({
    where: { id: projectId },
    data: {
      isPublished: payload.isPublished,
    },
  })

  return c.json(project)
})
